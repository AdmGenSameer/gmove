package bridge

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/AdmGenSameer/gmove/internal/config"
	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/AdmGenSameer/gmove/internal/daemon"
	"github.com/AdmGenSameer/gmove/internal/database"
	"github.com/AdmGenSameer/gmove/internal/dedup"
	"github.com/AdmGenSameer/gmove/internal/deletion"
	"github.com/AdmGenSameer/gmove/internal/rclone"
	"github.com/AdmGenSameer/gmove/internal/safety"
	"github.com/AdmGenSameer/gmove/internal/scanner"
	"github.com/AdmGenSameer/gmove/internal/transfer"
	"github.com/AdmGenSameer/gmove/internal/utils"
)

type Request struct {
	Type          string   `json:"type"`
	RelativePaths []string `json:"relative_paths,omitempty"`
	OpID          int64    `json:"op_id,omitempty"`
	ItemIDs       []int64  `json:"item_ids,omitempty"`
	Token         string   `json:"token,omitempty"`
	Name          string   `json:"name,omitempty"`
	Source        string   `json:"source,omitempty"`
	Remote        string   `json:"remote,omitempty"`
	RemotePath    string   `json:"remote_path,omitempty"`
}

type LibraryDTO struct {
	Name       string `json:"name"`
	Source     string `json:"source"`
	Remote     string `json:"remote"`
	RemotePath string `json:"remote_path"`
	IsDefault  bool   `json:"is_default"`
}

type MediaItemDTO struct {
	Name          string `json:"name"`
	IsDirectory   bool   `json:"is_directory"`
	RelativePath  string `json:"relative_path"`
	SourceAbsPath string `json:"source_abs_path"`
	SizeBytes     int64  `json:"size_bytes"`
	FileCount     int    `json:"file_count"`
	MtimeEpoch    int64  `json:"mtime_epoch"`
	Hardlinks     uint64 `json:"hardlinks"`
}

type DiskSpaceDTO struct {
	TotalBytes uint64 `json:"total_bytes"`
	FreeBytes  uint64 `json:"free_bytes"`
	UsedBytes  uint64 `json:"used_bytes"`
}

type FailedDeletionDTO struct {
	RelativePath string `json:"relative_path"`
	Reason       string `json:"reason"`
}

type ActiveOpDTO struct {
	Op             *database.Operation `json:"op"`
	Alive          bool                `json:"alive"`
	VerifiedCount  int                 `json:"verified_count"`
	FailedCount    int                 `json:"failed_count"`
	PendingCount   int                 `json:"pending_count"`
	TotalItems     int                 `json:"total_items"`
	CurrentFile    string              `json:"current_file,omitempty"`
	RecentLogs     []string            `json:"recent_logs,omitempty"`
}

type Server struct {
	cfg          *config.Config
	configPath   string
	repo         *database.Repository
	rcloneClient rclone.RcloneClient
	scanner      *scanner.Scanner
	transferMgr  *transfer.Manager
	deleter      *deletion.Deleter

	in  io.Reader
	out io.Writer
	mu  sync.Mutex

	stateMu       sync.Mutex
	activeLibrary string
	defaultProf   config.Profile
	lastItems     map[string]*scanner.MediaItem
	cancelFunc    context.CancelFunc
}

func NewServer(cfg *config.Config, configPath string, repo *database.Repository, rClient rclone.RcloneClient, del *deletion.Deleter) *Server {
	scn := scanner.New(cfg.Source)
	if len(cfg.IgnoreDirs) > 0 {
		scn.SetIgnoreDirs(cfg.IgnoreDirs)
	}
	if cfg.Profiles == nil {
		cfg.Profiles = make(map[string]config.Profile)
	}
	return &Server{
		cfg:           cfg,
		configPath:    configPath,
		repo:          repo,
		rcloneClient:  rClient,
		scanner:       scn,
		transferMgr:   transfer.NewManager(cfg, repo, rClient),
		deleter:       del,
		in:            os.Stdin,
		out:           os.Stdout,
		activeLibrary: "default",
		defaultProf: config.Profile{
			Source:     cfg.Source,
			Remote:     cfg.Remote,
			RemotePath: cfg.RemotePath,
		},
		lastItems: make(map[string]*scanner.MediaItem),
	}
}

func (s *Server) emit(payload map[string]any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	b, err := json.Marshal(payload)
	if err != nil {
		return
	}
	_, _ = s.out.Write(append(b, '\n'))
}

func (s *Server) Run() error {
	s.emit(map[string]any{
		"type":             "ready",
		"version":          constants.Version,
		"source":           s.cfg.Source,
		"remote":           s.cfg.RemoteDestination(),
		"active_library":   s.activeLibrary,
		"libraries":        s.snapshotLibraries(),
		"active_operation": s.snapshotActiveOperation(),
	})

	sc := bufio.NewScanner(s.in)
	sc.Buffer(make([]byte, 0, 64*1024), 4*1024*1024)

	for sc.Scan() {
		line := sc.Bytes()
		if len(line) == 0 {
			continue
		}
		var req Request
		if err := json.Unmarshal(line, &req); err != nil {
			s.emit(map[string]any{
				"type":    "error",
				"message": fmt.Sprintf("invalid request json: %v", err),
			})
			continue
		}

		switch req.Type {
		case "scan":
			go s.handleScan()
		case "prepare":
			go s.handlePrepare(req.RelativePaths)
		case "check_remote":
			go s.handleCheckRemote(req.RelativePaths)
		case "start":
			go s.handleStart(req.OpID)
		case "cancel":
			s.handleCancel()
		case "detach":
			go s.handleDetach(req.OpID)
		case "delete":
			go s.handleDelete(req.OpID, req.ItemIDs, req.Token)
		case "list_libraries":
			s.handleListLibraries()
		case "add_library":
			s.handleAddLibrary(req.Name, req.Source, req.Remote, req.RemotePath)
		case "delete_library":
			s.handleDeleteLibrary(req.Name)
		case "switch_library":
			s.handleSwitchLibrary(req.Name)
		case "check_active_op":
			s.emit(map[string]any{
				"type":             "active_op_status",
				"active_operation": s.snapshotActiveOperation(),
			})
		case "watch_op":
			go s.handleWatchOp(req.OpID)
		case "stop_op":
			go s.handleStopOp(req.OpID)
		case "quit":
			s.handleCancel()
			return nil
		default:
			s.emit(map[string]any{
				"type":    "error",
				"message": fmt.Sprintf("unknown command type: %s", req.Type),
			})
		}
	}

	s.handleCancel()
	return sc.Err()
}

func (s *Server) handleScan() {
	items, err := s.scanner.Scan()
	if err != nil {
		s.emit(map[string]any{
			"type":  "scan_result",
			"error": err.Error(),
		})
		return
	}

	byPath := make(map[string]*scanner.MediaItem, len(items))
	dtos := make([]MediaItemDTO, 0, len(items))
	for _, it := range items {
		byPath[it.RelativePath] = it
		dtos = append(dtos, MediaItemDTO{
			Name:          it.Name,
			IsDirectory:   it.IsDirectory,
			RelativePath:  it.RelativePath,
			SourceAbsPath: it.SourceAbsPath,
			SizeBytes:     it.SizeBytes,
			FileCount:     it.FileCount,
			MtimeEpoch:    it.MtimeEpoch,
			Hardlinks:     it.Hardlinks,
		})
	}

	s.stateMu.Lock()
	s.lastItems = byPath
	s.stateMu.Unlock()

	var diskDTO *DiskSpaceDTO
	if disk, err := utils.GetDiskSpace(s.cfg.Source); err == nil && disk != nil {
		diskDTO = &DiskSpaceDTO{
			TotalBytes: disk.TotalBytes,
			FreeBytes:  disk.FreeBytes,
			UsedBytes:  disk.UsedBytes,
		}
	}

	s.emit(map[string]any{
		"type":  "scan_result",
		"items": dtos,
		"disk":  diskDTO,
	})
}

func (s *Server) handleCheckRemote(relativePaths []string) {
	s.stateMu.Lock()
	selected := make([]*scanner.MediaItem, 0, len(relativePaths))
	for _, rel := range relativePaths {
		if it, ok := s.lastItems[rel]; ok {
			selected = append(selected, it)
		}
	}
	remoteDest := s.cfg.RemoteDestination()
	client := s.rcloneClient
	s.stateMu.Unlock()

	if len(selected) == 0 {
		s.emit(map[string]any{
			"type":    "remote_check_result",
			"results": []dedup.CheckResult{},
		})
		return
	}

	checker := dedup.NewChecker(client)
	results, err := checker.Analyze(context.Background(), remoteDest, selected)
	if err != nil {
		s.emit(map[string]any{
			"type":  "remote_check_result",
			"error": err.Error(),
		})
		return
	}

	s.emit(map[string]any{
		"type":    "remote_check_result",
		"results": results,
	})
}

func (s *Server) handlePrepare(relativePaths []string) {
	s.stateMu.Lock()
	selected := make([]*scanner.MediaItem, 0, len(relativePaths))
	for _, rel := range relativePaths {
		if it, ok := s.lastItems[rel]; ok {
			selected = append(selected, it)
		}
	}
	s.stateMu.Unlock()

	if len(selected) == 0 {
		s.emit(map[string]any{
			"type":  "operation_prepared",
			"error": "no matching items selected; run scan first",
		})
		return
	}

	op, dbItems, err := s.transferMgr.PrepareOperation(selected, false)
	if err != nil {
		s.emit(map[string]any{
			"type":  "operation_prepared",
			"error": err.Error(),
		})
		return
	}

	s.emit(map[string]any{
		"type":     "operation_prepared",
		"op":       op,
		"db_items": dbItems,
	})
}

func (s *Server) handleStart(opID int64) {
	if opID <= 0 {
		s.emit(map[string]any{
			"type":    "error",
			"message": "invalid op_id",
		})
		return
	}

	ctx, cancel := context.WithCancel(context.Background())
	s.stateMu.Lock()
	if s.cancelFunc != nil {
		s.cancelFunc()
	}
	s.cancelFunc = cancel
	s.stateMu.Unlock()

	execErr := s.transferMgr.Execute(ctx, opID, func(ev transfer.TransferEvent) {
		payload := map[string]any{
			"type":            "transfer_event",
			"event_type":      ev.Type,
			"message":         ev.Message,
			"verified_count":  ev.VerifiedCount,
			"failed_count":    ev.FailedCount,
			"total_bytes":     ev.TotalBytes,
			"completed_bytes": ev.CompletedBytes,
		}
		if ev.Item != nil {
			payload["item"] = ev.Item
		}
		if ev.Stats != nil {
			payload["stats"] = ev.Stats
		}
		if ev.Error != nil {
			payload["error"] = ev.Error.Error()
		}
		s.emit(payload)
	})

	verified, _ := s.repo.GetVerifiedItems(opID)
	out := map[string]any{
		"type":           "batch_done",
		"op_id":          opID,
		"verified_items": verified,
	}
	if execErr != nil {
		out["error"] = execErr.Error()
	}
	s.emit(out)
}

func (s *Server) handleCancel() {
	s.stateMu.Lock()
	cancel := s.cancelFunc
	s.cancelFunc = nil
	s.stateMu.Unlock()
	if cancel != nil {
		cancel()
	}
}

func (s *Server) handleDetach(opID int64) {
	s.handleCancel()
	pid, err := daemon.SpawnWorker(opID, s.configPath)
	if err != nil {
		s.emit(map[string]any{
			"type":  "detached",
			"op_id": opID,
			"error": err.Error(),
		})
		return
	}
	s.emit(map[string]any{
		"type":  "detached",
		"op_id": opID,
		"pid":   pid,
	})
}

func (s *Server) handleDelete(opID int64, itemIDs []int64, token string) {
	req := &deletion.DeleteRequest{
		OperationID:       opID,
		ItemIDs:           itemIDs,
		ConfirmationToken: token,
	}
	res, err := s.deleter.Execute(req)
	if err != nil {
		s.emit(map[string]any{
			"type":  "delete_result",
			"error": err.Error(),
		})
		return
	}

	failed := make([]FailedDeletionDTO, 0, len(res.Failed))
	for _, f := range res.Failed {
		rel := ""
		if f.Item != nil {
			rel = f.Item.RelativePath
		}
		failed = append(failed, FailedDeletionDTO{
			RelativePath: rel,
			Reason:       f.Reason,
		})
	}

	s.emit(map[string]any{
		"type":              "delete_result",
		"deleted_count":     res.DeletedCount,
		"total_bytes_freed": res.TotalBytesFreed,
		"failed":            failed,
	})
}

func (s *Server) snapshotLibraries() []LibraryDTO {
	s.stateMu.Lock()
	defer s.stateMu.Unlock()

	list := []LibraryDTO{
		{
			Name:       "default",
			Source:     s.defaultProf.Source,
			Remote:     s.defaultProf.Remote,
			RemotePath: s.defaultProf.RemotePath,
			IsDefault:  true,
		},
	}

	keys := make([]string, 0, len(s.cfg.Profiles))
	for k := range s.cfg.Profiles {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	for _, k := range keys {
		p := s.cfg.Profiles[k]
		list = append(list, LibraryDTO{
			Name:       k,
			Source:     p.Source,
			Remote:     p.Remote,
			RemotePath: p.RemotePath,
			IsDefault:  false,
		})
	}
	return list
}

func (s *Server) handleListLibraries() {
	s.emit(map[string]any{
		"type":           "libraries_list",
		"libraries":      s.snapshotLibraries(),
		"active_library": s.activeLibrary,
	})
}

func expandHome(p string) string {
	p = strings.TrimSpace(p)
	if strings.HasPrefix(p, "~/") || p == "~" {
		if home, err := os.UserHomeDir(); err == nil {
			return filepath.Join(home, p[1:])
		}
	}
	return p
}

func (s *Server) handleAddLibrary(name, source, remote, remotePath string) {
	key := strings.ToLower(strings.TrimSpace(name))
	if key == "" {
		s.emit(map[string]any{"type": "library_saved", "error": "library name is required"})
		return
	}
	if key == "default" {
		s.emit(map[string]any{"type": "library_saved", "error": "cannot overwrite reserved 'default' library"})
		return
	}

	src := expandHome(source)
	if src == "" || !filepath.IsAbs(src) {
		s.emit(map[string]any{"type": "library_saved", "error": "source must be an absolute path"})
		return
	}
	rem := strings.TrimSuffix(strings.TrimSpace(remote), ":")
	if rem == "" {
		s.emit(map[string]any{"type": "library_saved", "error": "remote name is required (e.g. gdrive)"})
		return
	}
	rPath := strings.TrimPrefix(strings.TrimSpace(remotePath), "/")

	s.stateMu.Lock()
	if s.cfg.Profiles == nil {
		s.cfg.Profiles = make(map[string]config.Profile)
	}
	s.cfg.Profiles[key] = config.Profile{
		Source:     src,
		Remote:     rem,
		RemotePath: rPath,
	}
	var saveErr error
	if s.configPath != "" {
		saveErr = s.cfg.Save(s.configPath)
	}
	s.stateMu.Unlock()

	if saveErr != nil {
		s.emit(map[string]any{"type": "library_saved", "error": fmt.Sprintf("failed to save config: %v", saveErr)})
		return
	}

	s.emit(map[string]any{
		"type":           "library_saved",
		"name":           key,
		"libraries":      s.snapshotLibraries(),
		"active_library": s.activeLibrary,
	})
}

func (s *Server) handleDeleteLibrary(name string) {
	key := strings.ToLower(strings.TrimSpace(name))
	if key == "" || key == "default" {
		s.emit(map[string]any{"type": "library_deleted", "error": "cannot delete the default library"})
		return
	}

	s.stateMu.Lock()
	if _, ok := s.cfg.Profiles[key]; !ok {
		s.stateMu.Unlock()
		s.emit(map[string]any{"type": "library_deleted", "error": fmt.Sprintf("library '%s' not found", key)})
		return
	}
	delete(s.cfg.Profiles, key)
	var saveErr error
	if s.configPath != "" {
		saveErr = s.cfg.Save(s.configPath)
	}
	wasActive := s.activeLibrary == key
	s.stateMu.Unlock()

	if saveErr != nil {
		s.emit(map[string]any{"type": "library_deleted", "error": fmt.Sprintf("failed to save config: %v", saveErr)})
		return
	}

	if wasActive {
		s.handleSwitchLibrary("default")
	}

	s.emit(map[string]any{
		"type":           "library_deleted",
		"name":           key,
		"libraries":      s.snapshotLibraries(),
		"active_library": s.activeLibrary,
	})
}

func (s *Server) handleSwitchLibrary(name string) {
	key := strings.ToLower(strings.TrimSpace(name))
	s.stateMu.Lock()
	var target config.Profile
	if key == "" || key == "default" {
		key = "default"
		target = s.defaultProf
	} else {
		p, ok := s.cfg.Profiles[key]
		if !ok {
			s.stateMu.Unlock()
			s.emit(map[string]any{"type": "library_switched", "error": fmt.Sprintf("library '%s' not found", key)})
			return
		}
		target = p
	}

	src := expandHome(target.Source)
	val, err := safety.NewValidator(src)
	if err != nil {
		s.stateMu.Unlock()
		s.emit(map[string]any{"type": "library_switched", "error": fmt.Sprintf("invalid source directory: %v", err)})
		return
	}

	s.cfg.Source = src
	s.cfg.Remote = target.Remote
	s.cfg.RemotePath = target.RemotePath
	s.activeLibrary = key

	scn := scanner.New(src)
	if len(s.cfg.IgnoreDirs) > 0 {
		scn.SetIgnoreDirs(s.cfg.IgnoreDirs)
	}
	s.scanner = scn
	s.transferMgr = transfer.NewManager(s.cfg, s.repo, s.rcloneClient)
	s.deleter = deletion.NewDeleter(s.repo, val, src)
	s.lastItems = make(map[string]*scanner.MediaItem)
	dest := s.cfg.RemoteDestination()
	s.stateMu.Unlock()

	s.emit(map[string]any{
		"type":           "library_switched",
		"active_library": key,
		"source":         src,
		"remote":         dest,
		"libraries":      s.snapshotLibraries(),
	})

	go s.handleScan()
}

func (s *Server) snapshotActiveOperation() *ActiveOpDTO {
	op, err := s.repo.GetRunningOperation()
	if err != nil || op == nil {
		op, err = s.repo.GetIncompleteOperation()
		if err != nil || op == nil {
			return nil
		}
	}

	alive := op.PID > 0 && daemon.IsProcessAlive(op.PID)
	items, _ := s.repo.GetTransferItems(op.ID)
	dto := &ActiveOpDTO{
		Op:         op,
		Alive:      alive,
		TotalItems: len(items),
	}
	for _, it := range items {
		switch it.Status {
		case constants.StatusVerified, constants.StatusDeleted:
			dto.VerifiedCount++
		case constants.StatusFailed:
			dto.FailedCount++
		case constants.StatusTransferring, constants.StatusVerifying:
			dto.CurrentFile = it.Name
		default:
			dto.PendingCount++
		}
	}

	events, err := s.repo.QueryEvents(database.EventFilter{
		OperationID: &op.ID,
		Limit:       25,
	})
	if err == nil && len(events) > 0 {
		// Reverse to chronological order
		logs := make([]string, 0, len(events))
		for i := len(events) - 1; i >= 0; i-- {
			ev := events[i]
			line := fmt.Sprintf("[%s] %s", strings.ToUpper(ev.Level), ev.Message)
			if ev.Details != "" {
				line = line + " — " + ev.Details
			}
			logs = append(logs, line)
		}
		dto.RecentLogs = logs
	}
	return dto
}

func (s *Server) handleWatchOp(opID int64) {
	if opID <= 0 {
		return
	}
	// Cancel any existing watch loop
	s.handleCancel()
	ctx, cancel := context.WithCancel(context.Background())
	s.stateMu.Lock()
	s.cancelFunc = cancel
	s.stateMu.Unlock()

	ticker := time.NewTicker(1200 * time.Millisecond)
	defer ticker.Stop()

	sendSnapshot := func() bool {
		snap := s.snapshotActiveOperation()
		if snap == nil || snap.Op == nil || snap.Op.ID != opID {
			op, err := s.repo.GetOperation(opID)
			if err != nil || op == nil {
				return false
			}
			verified, _ := s.repo.GetVerifiedItems(opID)
			s.emit(map[string]any{
				"type":           "batch_done",
				"op_id":          opID,
				"verified_items": verified,
			})
			return false
		}
		s.emit(map[string]any{
			"type":             "active_op_status",
			"active_operation": snap,
		})
		if !snap.Alive && (snap.Op.Status == constants.StatusCompleted || snap.Op.Status == constants.StatusCompletedWithErrors) {
			verified, _ := s.repo.GetVerifiedItems(opID)
			s.emit(map[string]any{
				"type":           "batch_done",
				"op_id":          opID,
				"verified_items": verified,
			})
			return false
		}
		return true
	}

	if !sendSnapshot() {
		return
	}

	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			if !sendSnapshot() {
				return
			}
		}
	}
}

func (s *Server) handleStopOp(opID int64) {
	s.handleCancel()
	if opID <= 0 {
		return
	}
	op, err := s.repo.GetOperation(opID)
	if err != nil || op == nil {
		return
	}
	if op.PID > 0 && daemon.IsProcessAlive(op.PID) {
		_ = daemon.StopWorker(op.PID)
	}
	_ = s.repo.UpdateOperationStatus(opID, constants.StatusInterrupted, nil)
	_ = s.repo.UpdateOperationPID(opID, 0)
	s.emit(map[string]any{
		"type":             "active_op_status",
		"active_operation": s.snapshotActiveOperation(),
	})
}
