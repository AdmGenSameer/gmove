package tui

import (
	"context"
	"fmt"
	"math"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/AdmGenSameer/gmove/internal/config"
	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/AdmGenSameer/gmove/internal/daemon"
	"github.com/AdmGenSameer/gmove/internal/database"
	"github.com/AdmGenSameer/gmove/internal/dedup"
	"github.com/AdmGenSameer/gmove/internal/deletion"
	"github.com/AdmGenSameer/gmove/internal/logger"
	"github.com/AdmGenSameer/gmove/internal/rclone"
	"github.com/AdmGenSameer/gmove/internal/safety"
	"github.com/AdmGenSameer/gmove/internal/scanner"
	"github.com/AdmGenSameer/gmove/internal/transfer"
	"github.com/AdmGenSameer/gmove/internal/utils"
	"github.com/charmbracelet/bubbles/spinner"
	"github.com/charmbracelet/bubbles/textinput"
	tea "github.com/charmbracelet/bubbletea"
	"github.com/charmbracelet/lipgloss"
)

type ViewMode int

const (
	ViewSelection ViewMode = iota
	ViewLibraries
	ViewPlan
	ViewTransferring
	ViewDeleteConfirm
	ViewFinished
)

type LibraryEntry struct {
	Name       string
	Source     string
	Remote     string
	RemotePath string
	IsDefault  bool
}

type ActiveOpSnapshot struct {
	Op            *database.Operation
	Alive         bool
	VerifiedCount int
	FailedCount   int
	PendingCount  int
	TotalItems    int
	CurrentFile   string
	RecentLogs    []string
}

// Bubble Tea messages
type (
	ScanCompleteMsg struct {
		Items []*scanner.MediaItem
		Disk  *utils.DiskSpace
		Err   error
	}
	RemoteCheckMsg struct {
		Results map[string]dedup.CheckResult
		Err     error
	}
	ActiveOpMsg struct {
		Snapshot *ActiveOpSnapshot
	}
	WatchTickMsg         struct{}
	OperationPreparedMsg struct {
		Op      *database.Operation
		DbItems []*database.TransferItem
		Err     error
	}
	TransferEventMsg transfer.TransferEvent
	DeletionDoneMsg  struct {
		Result *deletion.DeleteResult
		Err    error
	}
)

type Model struct {
	cfg          *config.Config
	configPath   string
	repo         *database.Repository
	rcloneClient rclone.RcloneClient
	scanner      *scanner.Scanner
	transferMgr  *transfer.Manager
	deleter      *deletion.Deleter

	// Layout & mode
	mode       ViewMode
	width      int
	height     int
	err        error
	statusMsg  string
	cancelFunc context.CancelFunc
	spinner    spinner.Model

	// Libraries state
	activeLibrary string
	defaultProf   config.Profile
	libraries     []LibraryEntry
	libCursor     int
	libStatus     string
	libFormActive bool
	libFormField  int // 0=name, 1=source, 2=remote, 3=remote_path
	libInputs     [4]textinput.Model
	libFormErr    string

	// Selection state
	allItems     []*scanner.MediaItem
	visibleItems []*scanner.MediaItem
	selectedMap  map[string]bool
	cursor       int
	diskSpace    *utils.DiskSpace
	isLoading    bool
	scanErr      string
	searchInput  textinput.Model
	isSearching  bool
	sortBy       scanner.SortBy
	sortDesc     bool

	// Remote duplicate check state
	isCheckingRemote bool
	remoteCheckErr   string
	remoteChecks     map[string]dedup.CheckResult

	// Active background / interrupted op state
	activeOpSnap *ActiveOpSnapshot
	watchingBgOp bool

	// Transfer state
	activeOp          *database.Operation
	activeDbItems     []*database.TransferItem
	eventChan         chan transfer.TransferEvent
	logLines          []string
	currentFile       string
	currentBytes      int64
	currentTotal      int64
	currentSpeed      float64
	currentETA        int64
	overallBytes      int64
	overallTotal      int64
	completedCount    int
	transferringCount int
	pendingCount      int
	failedCount       int

	// Deletion & finish state
	deleteInput   textinput.Model
	deleteResult  *deletion.DeleteResult
	deleteError   string
	verifiedItems []*database.TransferItem
	detachedPID   int
	detachedOpID  int64
}

func NewModel(cfg *config.Config, repo *database.Repository, rClient rclone.RcloneClient, del *deletion.Deleter) *Model {
	if cfg.Profiles == nil {
		cfg.Profiles = make(map[string]config.Profile)
	}

	ti := textinput.New()
	ti.Placeholder = "Filter by title or folder…"
	ti.CharLimit = 64

	delInput := textinput.New()
	delInput.Placeholder = "DELETE"
	delInput.CharLimit = 10

	sp := spinner.New()
	sp.Spinner = spinner.Dot
	sp.Style = GoldStyle

	var libInputs [4]textinput.Model
	placeholders := [4]string{
		"e.g. documentaries, anime, 4k",
		"/mnt/media/documentaries",
		"gdrive",
		"Media/Documentaries",
	}
	for i := range libInputs {
		in := textinput.New()
		in.Placeholder = placeholders[i]
		in.CharLimit = 256
		libInputs[i] = in
	}

	scn := scanner.New(cfg.Source)
	if len(cfg.IgnoreDirs) > 0 {
		scn.SetIgnoreDirs(cfg.IgnoreDirs)
	}

	m := &Model{
		cfg:           cfg,
		repo:          repo,
		rcloneClient:  rClient,
		scanner:       scn,
		transferMgr:   transfer.NewManager(cfg, repo, rClient),
		deleter:       del,
		mode:          ViewSelection,
		width:         100,
		height:        28,
		spinner:       sp,
		activeLibrary: "default",
		defaultProf: config.Profile{
			Source:     cfg.Source,
			Remote:     cfg.Remote,
			RemotePath: cfg.RemotePath,
		},
		selectedMap:  make(map[string]bool),
		isLoading:    true,
		searchInput:  ti,
		deleteInput:  delInput,
		libInputs:    libInputs,
		remoteChecks: make(map[string]dedup.CheckResult),
		sortBy:       scanner.SortByName,
	}
	m.refreshLibraries()
	return m
}

func (m *Model) SetConfigPath(path string) {
	m.configPath = path
}

func (m *Model) DetachedPID() int {
	return m.detachedPID
}

func (m *Model) DetachedOpID() int64 {
	return m.detachedOpID
}

func (m *Model) Init() tea.Cmd {
	return tea.Batch(
		m.spinner.Tick,
		textinput.Blink,
		m.scanCmd(),
		m.checkActiveOpCmd(),
	)
}

func (m *Model) refreshLibraries() {
	list := []LibraryEntry{
		{
			Name:       "default",
			Source:     m.defaultProf.Source,
			Remote:     m.defaultProf.Remote,
			RemotePath: m.defaultProf.RemotePath,
			IsDefault:  true,
		},
	}
	keys := make([]string, 0, len(m.cfg.Profiles))
	for k := range m.cfg.Profiles {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		p := m.cfg.Profiles[k]
		list = append(list, LibraryEntry{
			Name:       k,
			Source:     p.Source,
			Remote:     p.Remote,
			RemotePath: p.RemotePath,
		})
	}
	m.libraries = list
	if m.libCursor >= len(m.libraries) {
		m.libCursor = len(m.libraries) - 1
	}
	if m.libCursor < 0 {
		m.libCursor = 0
	}
}

func (m *Model) scanCmd() tea.Cmd {
	scn := m.scanner
	src := m.cfg.Source
	return func() tea.Msg {
		items, err := scn.Scan()
		if err != nil {
			return ScanCompleteMsg{Err: err}
		}
		disk, _ := utils.GetDiskSpace(src)
		return ScanCompleteMsg{Items: items, Disk: disk}
	}
}

func (m *Model) checkActiveOpCmd() tea.Cmd {
	repo := m.repo
	return func() tea.Msg {
		return ActiveOpMsg{Snapshot: loadActiveOpSnapshot(repo)}
	}
}

func loadActiveOpSnapshot(repo *database.Repository) *ActiveOpSnapshot {
	if repo == nil {
		return nil
	}
	op, err := repo.GetRunningOperation()
	if err != nil || op == nil {
		op, err = repo.GetIncompleteOperation()
		if err != nil || op == nil {
			return nil
		}
	}
	alive := op.PID > 0 && daemon.IsProcessAlive(op.PID)
	items, _ := repo.GetTransferItems(op.ID)
	snap := &ActiveOpSnapshot{
		Op:         op,
		Alive:      alive,
		TotalItems: len(items),
	}
	for _, it := range items {
		switch it.Status {
		case constants.StatusVerified, constants.StatusDeleted:
			snap.VerifiedCount++
		case constants.StatusFailed:
			snap.FailedCount++
		case constants.StatusTransferring, constants.StatusVerifying:
			snap.CurrentFile = it.Name
		default:
			snap.PendingCount++
		}
	}
	events, err := repo.QueryEvents(database.EventFilter{
		OperationID: &op.ID,
		Limit:       30,
	})
	if err == nil && len(events) > 0 {
		logs := make([]string, 0, len(events))
		for i := len(events) - 1; i >= 0; i-- {
			ev := events[i]
			line := fmt.Sprintf("[%s] %s", strings.ToUpper(ev.Level), ev.Message)
			if ev.Details != "" {
				line += " — " + ev.Details
			}
			logs = append(logs, line)
		}
		snap.RecentLogs = logs
	}
	return snap
}

func watchTickCmd() tea.Cmd {
	return tea.Tick(1200*time.Millisecond, func(time.Time) tea.Msg {
		return WatchTickMsg{}
	})
}

func (m *Model) checkRemoteCmd(selected []*scanner.MediaItem) tea.Cmd {
	client := m.rcloneClient
	dest := m.cfg.RemoteDestination()
	return func() tea.Msg {
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		checker := dedup.NewChecker(client)
		res, err := checker.Analyze(ctx, dest, selected)
		if err != nil {
			return RemoteCheckMsg{Err: err}
		}
		byRel := make(map[string]dedup.CheckResult, len(res))
		for _, r := range res {
			byRel[r.RelativePath] = r
		}
		return RemoteCheckMsg{Results: byRel}
	}
}

func (m *Model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.WindowSizeMsg:
		m.width = maxInt(40, msg.Width)
		m.height = maxInt(12, msg.Height)
		return m, nil

	case spinner.TickMsg:
		var cmd tea.Cmd
		m.spinner, cmd = m.spinner.Update(msg)
		return m, cmd

	case tea.KeyMsg:
		if msg.Type == tea.KeyCtrlC {
			if m.cancelFunc != nil && !m.watchingBgOp {
				m.cancelFunc()
			}
			return m, tea.Quit
		}
		switch m.mode {
		case ViewSelection:
			return m.updateSelection(msg)
		case ViewLibraries:
			return m.updateLibraries(msg)
		case ViewPlan:
			return m.updatePlan(msg)
		case ViewTransferring:
			return m.updateTransferring(msg)
		case ViewDeleteConfirm:
			return m.updateDeleteConfirm(msg)
		case ViewFinished:
			if msg.String() == "q" || msg.Type == tea.KeyEnter {
				return m, tea.Quit
			}
		}

	case ScanCompleteMsg:
		m.isLoading = false
		if msg.Err != nil {
			m.scanErr = msg.Err.Error()
			logger.Errorf("tui", "Library scan failed: %v", msg.Err)
		} else {
			m.scanErr = ""
			m.allItems = msg.Items
			m.diskSpace = msg.Disk
			m.filterAndSort()
			logger.Infof("tui", "Scan finished: %d media items discovered", len(msg.Items))
		}
		return m, nil

	case ActiveOpMsg:
		m.activeOpSnap = msg.Snapshot
		if m.watchingBgOp && m.mode == ViewTransferring {
			if msg.Snapshot == nil || (m.activeOp != nil && msg.Snapshot.Op != nil && msg.Snapshot.Op.ID != m.activeOp.ID) {
				if m.activeOp != nil {
					verified, _ := m.repo.GetVerifiedItems(m.activeOp.ID)
					m.verifiedItems = verified
					if len(verified) > 0 {
						m.watchingBgOp = false
						m.mode = ViewDeleteConfirm
						m.deleteInput.Focus()
						return m, nil
					}
				}
				m.watchingBgOp = false
				m.mode = ViewFinished
				return m, nil
			}
			s := msg.Snapshot
			m.activeOp = s.Op
			if s.CurrentFile != "" {
				m.currentFile = s.CurrentFile
			} else if s.Alive {
				m.currentFile = "Running in background…"
			}
			m.overallTotal = s.Op.TotalBytes
			m.completedCount = s.VerifiedCount
			m.failedCount = s.FailedCount
			m.pendingCount = s.PendingCount
			if s.Alive {
				m.transferringCount = 1
				m.statusMsg = fmt.Sprintf("Background PID %d · press Esc to browse or x to stop", s.Op.PID)
			} else {
				m.transferringCount = 0
				if s.Op.Status == constants.StatusCompleted || s.Op.Status == constants.StatusCompletedWithErrors {
					verified, _ := m.repo.GetVerifiedItems(s.Op.ID)
					m.verifiedItems = verified
					m.watchingBgOp = false
					if len(verified) > 0 {
						m.mode = ViewDeleteConfirm
						m.deleteInput.Focus()
					} else {
						m.mode = ViewFinished
					}
					return m, nil
				}
			}
			if len(s.RecentLogs) > 0 {
				m.logLines = s.RecentLogs
			}
			return m, watchTickCmd()
		}
		return m, nil

	case WatchTickMsg:
		if m.watchingBgOp && m.mode == ViewTransferring {
			return m, m.checkActiveOpCmd()
		}
		return m, nil

	case RemoteCheckMsg:
		m.isCheckingRemote = false
		if msg.Err != nil {
			m.remoteCheckErr = msg.Err.Error()
		} else {
			m.remoteCheckErr = ""
			m.remoteChecks = msg.Results
		}
		return m, nil

	case OperationPreparedMsg:
		if msg.Err != nil {
			m.statusMsg = fmt.Sprintf("Prepare failed: %v", msg.Err)
			m.addLog(fmt.Sprintf("[ERROR] Prepare failed: %v", msg.Err))
			return m, nil
		}
		m.activeOp = msg.Op
		m.activeDbItems = msg.DbItems
		m.pendingCount = len(msg.DbItems)
		m.overallTotal = msg.Op.TotalBytes
		m.overallBytes = 0
		m.completedCount = 0
		m.failedCount = 0
		m.currentFile = "Connecting to remote…"
		m.addLog(fmt.Sprintf("[PLAN] Operation #%d prepared (%d items, %s)", msg.Op.ID, len(msg.DbItems), utils.FormatBytes(msg.Op.TotalBytes)))
		m.addLog("[rclone] Starting verified transfer pipeline…")

		ctx, cancel := context.WithCancel(context.Background())
		m.cancelFunc = cancel
		m.eventChan = make(chan transfer.TransferEvent, 200)

		go func() {
			_ = m.transferMgr.Execute(ctx, msg.Op.ID, func(ev transfer.TransferEvent) {
				m.eventChan <- ev
			})
			close(m.eventChan)
		}()

		return m, m.waitForEventCmd()

	case TransferEventMsg:
		ev := transfer.TransferEvent(msg)
		m.handleTransferEvent(ev)
		if m.mode == ViewTransferring && !m.watchingBgOp {
			return m, m.waitForEventCmd()
		}
		return m, nil

	case DeletionDoneMsg:
		if msg.Err != nil {
			m.deleteError = msg.Err.Error()
		} else {
			m.deleteResult = msg.Result
			m.mode = ViewFinished
		}
		return m, nil
	}

	return m, nil
}

func (m *Model) updateSelection(msg tea.KeyMsg) (tea.Model, tea.Cmd) {
	if m.isSearching {
		switch msg.Type {
		case tea.KeyEnter, tea.KeyEsc:
			m.isSearching = false
			m.searchInput.Blur()
			return m, nil
		default:
			var cmd tea.Cmd
			m.searchInput, cmd = m.searchInput.Update(msg)
			m.filterAndSort()
			return m, cmd
		}
	}

	switch msg.String() {
	case "q":
		return m, tea.Quit
	case "up", "k":
		if m.cursor > 0 {
			m.cursor--
		}
	case "down", "j":
		if m.cursor < len(m.visibleItems)-1 {
			m.cursor++
		}
	case " ":
		if len(m.visibleItems) > 0 {
			cur := m.visibleItems[m.cursor]
			m.selectedMap[cur.RelativePath] = !m.selectedMap[cur.RelativePath]
			m.statusMsg = ""
		}
	case "a":
		for _, it := range m.visibleItems {
			m.selectedMap[it.RelativePath] = true
		}
		m.statusMsg = ""
	case "n":
		m.selectedMap = make(map[string]bool)
	case "/":
		m.isSearching = true
		m.searchInput.Focus()
		return m, textinput.Blink
	case "s":
		switch m.sortBy {
		case scanner.SortByName:
			m.sortBy = scanner.SortBySize
			m.sortDesc = true
		case scanner.SortBySize:
			m.sortBy = scanner.SortByDate
			m.sortDesc = true
		default:
			m.sortBy = scanner.SortByName
			m.sortDesc = false
		}
		m.filterAndSort()
	case "r":
		m.isLoading = true
		m.scanErr = ""
		m.statusMsg = ""
		return m, tea.Batch(m.scanCmd(), m.checkActiveOpCmd())
	case "l":
		m.libStatus = ""
		m.libFormActive = false
		m.libFormErr = ""
		m.refreshLibraries()
		m.mode = ViewLibraries
	case "v":
		if m.activeOpSnap != nil && m.activeOpSnap.Op != nil {
			s := m.activeOpSnap
			m.activeOp = s.Op
			m.watchingBgOp = s.Alive
			m.overallTotal = s.Op.TotalBytes
			m.completedCount = s.VerifiedCount
			m.failedCount = s.FailedCount
			m.pendingCount = s.PendingCount
			m.logLines = s.RecentLogs
			if s.Alive {
				m.transferringCount = 1
				m.currentFile = s.CurrentFile
				if m.currentFile == "" {
					m.currentFile = "Connecting to background worker…"
				}
				m.statusMsg = fmt.Sprintf("Background PID %d · press Esc to browse or x to stop", s.Op.PID)
				m.mode = ViewTransferring
				return m, watchTickCmd()
			}
			// Resume interrupted op right in TUI
			m.transferringCount = 0
			m.currentFile = "Resuming operation…"
			m.mode = ViewTransferring
			ctx, cancel := context.WithCancel(context.Background())
			m.cancelFunc = cancel
			m.eventChan = make(chan transfer.TransferEvent, 200)
			opID := s.Op.ID
			go func() {
				_ = m.transferMgr.Execute(ctx, opID, func(ev transfer.TransferEvent) {
					m.eventChan <- ev
				})
				close(m.eventChan)
			}()
			return m, m.waitForEventCmd()
		}
	case "x":
		if m.activeOpSnap != nil && m.activeOpSnap.Alive && m.activeOpSnap.Op != nil {
			_ = daemon.StopWorker(m.activeOpSnap.Op.PID)
			_ = m.repo.UpdateOperationStatus(m.activeOpSnap.Op.ID, constants.StatusInterrupted, nil)
			_ = m.repo.UpdateOperationPID(m.activeOpSnap.Op.ID, 0)
			m.statusMsg = fmt.Sprintf("Stopped background upload Op #%d.", m.activeOpSnap.Op.ID)
			return m, m.checkActiveOpCmd()
		}
	case "enter":
		selected := m.getSelectedItems()
		if len(selected) == 0 {
			m.statusMsg = "Select at least one item with Space before continuing."
			return m, nil
		}
		m.statusMsg = ""
		m.remoteChecks = make(map[string]dedup.CheckResult)
		m.remoteCheckErr = ""
		m.isCheckingRemote = true
		m.mode = ViewPlan
		return m, m.checkRemoteCmd(selected)
	}
	return m, nil
}

func (m *Model) updateLibraries(msg tea.KeyMsg) (tea.Model, tea.Cmd) {
	if m.libFormActive {
		switch msg.Type {
		case tea.KeyEsc:
			m.libFormActive = false
			m.libFormErr = ""
			m.libInputs[m.libFormField].Blur()
			return m, nil
		case tea.KeyTab:
			m.libInputs[m.libFormField].Blur()
			m.libFormField = (m.libFormField + 1) % 4
			m.libInputs[m.libFormField].Focus()
			return m, textinput.Blink
		case tea.KeyEnter:
			if m.libFormField < 3 {
				m.libInputs[m.libFormField].Blur()
				m.libFormField++
				m.libInputs[m.libFormField].Focus()
				m.libFormErr = ""
				return m, textinput.Blink
			}
			if err := m.saveCustomLibrary(); err != nil {
				m.libFormErr = err.Error()
				return m, nil
			}
			m.libFormActive = false
			m.libFormErr = ""
			m.libInputs[m.libFormField].Blur()
			m.refreshLibraries()
			return m, nil
		default:
			var cmd tea.Cmd
			m.libInputs[m.libFormField], cmd = m.libInputs[m.libFormField].Update(msg)
			return m, cmd
		}
	}

	switch msg.String() {
	case "esc", "q":
		m.mode = ViewSelection
	case "up", "k":
		if m.libCursor > 0 {
			m.libCursor--
		}
	case "down", "j":
		if m.libCursor < len(m.libraries)-1 {
			m.libCursor++
		}
	case "a", "+":
		m.libStatus = ""
		m.libFormErr = ""
		m.libFormActive = true
		m.libFormField = 0
		for i := range m.libInputs {
			m.libInputs[i].SetValue("")
			m.libInputs[i].Blur()
		}
		defRemote := strings.TrimSuffix(m.cfg.Remote, ":")
		if defRemote == "" {
			defRemote = "gdrive"
		}
		m.libInputs[2].SetValue(defRemote)
		m.libInputs[0].Focus()
		return m, textinput.Blink
	case "d", "x":
		if m.libCursor >= 0 && m.libCursor < len(m.libraries) {
			lib := m.libraries[m.libCursor]
			if lib.IsDefault {
				m.libStatus = "Cannot delete the default library."
				return m, nil
			}
			delete(m.cfg.Profiles, lib.Name)
			if m.configPath != "" {
				if err := m.cfg.Save(m.configPath); err != nil {
					m.libStatus = fmt.Sprintf("Failed to save config: %v", err)
					return m, nil
				}
			}
			m.libStatus = fmt.Sprintf("Removed library %q.", lib.Name)
			wasActive := m.activeLibrary == lib.Name
			m.refreshLibraries()
			if wasActive {
				return m.switchToLibrary(m.libraries[0])
			}
		}
	case "enter":
		if m.libCursor >= 0 && m.libCursor < len(m.libraries) {
			return m.switchToLibrary(m.libraries[m.libCursor])
		}
	}
	return m, nil
}

func (m *Model) saveCustomLibrary() error {
	name := strings.ToLower(strings.TrimSpace(m.libInputs[0].Value()))
	if name == "" {
		return fmt.Errorf("library name is required")
	}
	if name == "default" {
		return fmt.Errorf("cannot overwrite reserved 'default' library")
	}
	src := strings.TrimSpace(m.libInputs[1].Value())
	if strings.HasPrefix(src, "~/") || src == "~" {
		if home, err := os.UserHomeDir(); err == nil {
			src = filepath.Join(home, src[1:])
		}
	}
	if src == "" || !filepath.IsAbs(src) {
		return fmt.Errorf("source must be an absolute path")
	}
	rem := strings.TrimSuffix(strings.TrimSpace(m.libInputs[2].Value()), ":")
	if rem == "" {
		return fmt.Errorf("remote name is required (e.g. gdrive)")
	}
	rPath := strings.TrimPrefix(strings.TrimSpace(m.libInputs[3].Value()), "/")

	m.cfg.Profiles[name] = config.Profile{
		Source:     src,
		Remote:     rem,
		RemotePath: rPath,
	}
	if m.configPath != "" {
		if err := m.cfg.Save(m.configPath); err != nil {
			return fmt.Errorf("failed to save config: %w", err)
		}
	}
	m.libStatus = fmt.Sprintf("Saved custom library %q.", name)
	return nil
}

func (m *Model) switchToLibrary(lib LibraryEntry) (tea.Model, tea.Cmd) {
	src := lib.Source
	if strings.HasPrefix(src, "~/") || src == "~" {
		if home, err := os.UserHomeDir(); err == nil {
			src = filepath.Join(home, src[1:])
		}
	}
	val, err := safety.NewValidator(src)
	if err != nil {
		m.libStatus = fmt.Sprintf("Invalid source path: %v", err)
		return m, nil
	}
	m.cfg.Source = src
	m.cfg.Remote = lib.Remote
	m.cfg.RemotePath = lib.RemotePath
	m.activeLibrary = lib.Name

	scn := scanner.New(src)
	if len(m.cfg.IgnoreDirs) > 0 {
		scn.SetIgnoreDirs(m.cfg.IgnoreDirs)
	}
	m.scanner = scn
	m.transferMgr = transfer.NewManager(m.cfg, m.repo, m.rcloneClient)
	m.deleter = deletion.NewDeleter(m.repo, val, src)
	m.selectedMap = make(map[string]bool)
	m.allItems = nil
	m.visibleItems = nil
	m.cursor = 0
	m.isLoading = true
	m.scanErr = ""
	m.statusMsg = ""
	m.mode = ViewSelection
	return m, m.scanCmd()
}

func (m *Model) updatePlan(msg tea.KeyMsg) (tea.Model, tea.Cmd) {
	switch msg.String() {
	case "y", "Y", "enter":
		m.mode = ViewTransferring
		m.watchingBgOp = false
		m.logLines = nil
		m.currentFile = "Preparing operation in database…"
		m.addLog("[PLAN] Confirmed transfer plan. Initializing operation…")
		selected := m.getSelectedItems()
		return m, func() tea.Msg {
			op, dbItems, err := m.transferMgr.PrepareOperation(selected, false)
			return OperationPreparedMsg{Op: op, DbItems: dbItems, Err: err}
		}
	case "n", "N", "esc":
		m.mode = ViewSelection
	case "q":
		return m, tea.Quit
	}
	return m, nil
}

func (m *Model) updateTransferring(msg tea.KeyMsg) (tea.Model, tea.Cmd) {
	if msg.Type == tea.KeyEsc {
		if m.watchingBgOp {
			m.watchingBgOp = false
			m.mode = ViewSelection
			return m, m.checkActiveOpCmd()
		}
		if m.activeOp != nil {
			return m.detachActiveOp()
		}
	}
	if msg.String() == "x" && m.watchingBgOp && m.activeOp != nil {
		if m.activeOp.PID > 0 && daemon.IsProcessAlive(m.activeOp.PID) {
			_ = daemon.StopWorker(m.activeOp.PID)
		}
		_ = m.repo.UpdateOperationStatus(m.activeOp.ID, constants.StatusInterrupted, nil)
		_ = m.repo.UpdateOperationPID(m.activeOp.ID, 0)
		m.watchingBgOp = false
		m.statusMsg = fmt.Sprintf("Stopped background upload Op #%d.", m.activeOp.ID)
		m.mode = ViewSelection
		return m, m.checkActiveOpCmd()
	}
	if msg.String() == "q" {
		if !m.watchingBgOp && m.cancelFunc != nil {
			m.cancelFunc()
		}
		return m, tea.Quit
	}
	if msg.String() == "d" && m.activeOp != nil && !m.watchingBgOp {
		return m.detachActiveOp()
	}
	return m, nil
}

func (m *Model) detachActiveOp() (tea.Model, tea.Cmd) {
	if m.cancelFunc != nil {
		m.cancelFunc()
	}
	pid, err := daemon.SpawnWorker(m.activeOp.ID, m.configPath)
	if err != nil {
		m.addLog(fmt.Sprintf("[ERROR] Failed to detach background worker: %v", err))
		return m, nil
	}
	m.detachedPID = pid
	m.detachedOpID = m.activeOp.ID
	logger.For("tui").WithOp(m.activeOp.ID).Infof("Transfer detached to background daemon (PID: %d)", pid)
	m.mode = ViewFinished
	return m, nil
}

func (m *Model) updateDeleteConfirm(msg tea.KeyMsg) (tea.Model, tea.Cmd) {
	switch msg.Type {
	case tea.KeyEsc:
		m.mode = ViewFinished
		m.statusMsg = "Deletion skipped. All local originals preserved."
		return m, nil
	case tea.KeyEnter:
		if strings.TrimSpace(m.deleteInput.Value()) == "DELETE" {
			return m, m.executeDeleteCmd()
		}
		m.deleteError = "You must type exact uppercase 'DELETE' to confirm."
		return m, nil
	default:
		var cmd tea.Cmd
		m.deleteInput, cmd = m.deleteInput.Update(msg)
		return m, cmd
	}
}

func (m *Model) waitForEventCmd() tea.Cmd {
	ch := m.eventChan
	return func() tea.Msg {
		if ch == nil {
			return nil
		}
		ev, ok := <-ch
		if !ok {
			return nil
		}
		return TransferEventMsg(ev)
	}
}

func (m *Model) executeDeleteCmd() tea.Cmd {
	items := m.verifiedItems
	opID := m.activeOp.ID
	token := m.deleteInput.Value()
	del := m.deleter
	return func() tea.Msg {
		var ids []int64
		for _, it := range items {
			ids = append(ids, it.ID)
		}
		res, err := del.Execute(&deletion.DeleteRequest{
			OperationID:       opID,
			ItemIDs:           ids,
			ConfirmationToken: token,
		})
		return DeletionDoneMsg{Result: res, Err: err}
	}
}

func (m *Model) addLog(msg string) {
	ts := time.Now().Format("15:04:05")
	m.logLines = append(m.logLines, fmt.Sprintf("%s  %s", ts, msg))
	if len(m.logLines) > 100 {
		m.logLines = m.logLines[len(m.logLines)-100:]
	}
}

func (m *Model) handleTransferEvent(ev transfer.TransferEvent) {
	if ev.Message != "" {
		m.addLog(ev.Message)
	}
	switch ev.Type {
	case transfer.EventItemStarted:
		if ev.Item != nil {
			m.currentFile = ev.Item.Name
			m.currentTotal = ev.Item.SizeBytes
			m.currentBytes = 0
		}
		m.transferringCount = 1
		if m.pendingCount > 0 {
			m.pendingCount--
		}
		m.statusMsg = ""
	case transfer.EventItemProgress:
		if ev.Stats != nil {
			// Prefer aggregate stats.Bytes (handles multi-file bundles cleanly), fallback to active file
			if ev.Stats.Bytes > 0 {
				m.currentBytes = ev.Stats.Bytes
			} else if len(ev.Stats.InProgressFiles) > 0 {
				m.currentBytes = ev.Stats.InProgressFiles[0].Bytes
			}
			if ev.Stats.TotalBytes > 0 {
				m.currentTotal = ev.Stats.TotalBytes
			}
			if ev.Stats.Speed > 0 {
				m.currentSpeed = ev.Stats.Speed
			} else if len(ev.Stats.InProgressFiles) > 0 && ev.Stats.InProgressFiles[0].Speed > 0 {
				m.currentSpeed = ev.Stats.InProgressFiles[0].Speed
			}
			if ev.Stats.ETA != nil {
				m.currentETA = *ev.Stats.ETA
			} else if len(ev.Stats.InProgressFiles) > 0 {
				m.currentETA = ev.Stats.InProgressFiles[0].ETA
			}
		}
		m.overallBytes = ev.CompletedBytes + m.currentBytes
	case transfer.EventItemTransferred:
		if ev.Item != nil {
			m.statusMsg = fmt.Sprintf("Verifying %s…", ev.Item.Name)
		}
	case transfer.EventItemVerified:
		m.completedCount++
		m.transferringCount = 0
		m.statusMsg = ""
	case transfer.EventItemFailed:
		m.failedCount++
		m.transferringCount = 0
	case transfer.EventBatchComplete:
		m.transferringCount = 0
		if m.activeOp != nil {
			verified, _ := m.repo.GetVerifiedItems(m.activeOp.ID)
			m.verifiedItems = verified
			if len(verified) > 0 {
				m.mode = ViewDeleteConfirm
				m.deleteInput.Focus()
				return
			}
		}
		m.mode = ViewFinished
	}
}

func (m *Model) filterAndSort() {
	m.visibleItems = scanner.Filter(m.allItems, m.searchInput.Value())
	scanner.Sort(m.visibleItems, m.sortBy, m.sortDesc)
	if m.cursor >= len(m.visibleItems) {
		m.cursor = len(m.visibleItems) - 1
	}
	if m.cursor < 0 {
		m.cursor = 0
	}
}

func (m *Model) getSelectedItems() []*scanner.MediaItem {
	var list []*scanner.MediaItem
	for _, it := range m.allItems {
		if m.selectedMap[it.RelativePath] {
			list = append(list, it)
		}
	}
	return list
}

func (m *Model) getSelectedTotalSize() int64 {
	var total int64
	for _, it := range m.allItems {
		if m.selectedMap[it.RelativePath] {
			total += it.SizeBytes
		}
	}
	return total
}

// ---------- Views ----------

func (m *Model) View() string {
	header := m.renderHeaderRail()
	var body string
	switch m.mode {
	case ViewSelection:
		body = m.viewSelection()
	case ViewLibraries:
		body = m.viewLibraries()
	case ViewPlan:
		body = m.viewPlan()
	case ViewTransferring:
		body = m.viewTransferring()
	case ViewDeleteConfirm:
		body = m.viewDeleteConfirm()
	case ViewFinished:
		body = m.viewFinished()
	}
	return header + "\n" + body
}

func (m *Model) renderHeaderRail() string {
	stages := []struct {
		mode  ViewMode
		label string
		num   string
	}{
		{ViewSelection, "SELECT", "1"},
		{ViewPlan, "PLAN", "2"},
		{ViewTransferring, "TRANSFER", "3"},
		{ViewDeleteConfirm, "CLEANUP", "4"},
	}

	activeIdx := 0
	switch m.mode {
	case ViewSelection, ViewLibraries:
		activeIdx = 0
	case ViewPlan:
		activeIdx = 1
	case ViewTransferring:
		activeIdx = 2
	case ViewDeleteConfirm:
		activeIdx = 3
	case ViewFinished:
		activeIdx = 4
	}

	compact := m.width < 86
	brand := BrandBadgeStyle.Render(" ◆ GMOVE ")
	if !compact {
		brand += " " + DimStyle.Render("v"+constants.Version)
	}

	var railParts []string
	for i, st := range stages {
		label := st.label
		if compact {
			label = st.num
		}
		switch {
		case i < activeIdx:
			railParts = append(railParts, EmeraldStyle.Render("✓ "+label))
		case i == activeIdx:
			railParts = append(railParts, GoldBoldStyle.Render("● "+label))
		default:
			railParts = append(railParts, DimStyle.Render("· "+label))
		}
	}
	rail := strings.Join(railParts, DimStyle.Render("  ─  "))

	remoteInfo := ""
	if !compact {
		remoteInfo = EmeraldStyle.Render("● ") + MutedStyle.Render(m.cfg.RemoteDestination())
	}

	innerW := m.width - 4
	gap := innerW - lipgloss.Width(brand) - lipgloss.Width(rail) - lipgloss.Width(remoteInfo)
	if gap < 2 {
		gap = 2
	}
	leftGap := gap / 2
	rightGap := gap - leftGap
	line := brand + strings.Repeat(" ", leftGap) + rail + strings.Repeat(" ", rightGap) + remoteInfo

	return BoxFrame(m.width, ColorBorder, 1, 0).Render(line)
}

func (m *Model) renderStorageBar(selectedBytes int64) string {
	barWidth := m.width - 24
	if barWidth < 14 {
		barWidth = 14
	}
	if m.diskSpace == nil || m.diskSpace.TotalBytes == 0 {
		return " " + DimStyle.Render("SRC ") + InkStyle.Render(m.cfg.Source) + "   " + DimStyle.Render("Disk telemetry unavailable")
	}

	total := float64(m.diskSpace.TotalBytes)
	used := float64(m.diskSpace.UsedBytes)
	sel := math.Min(float64(selectedBytes), used)
	remUsed := math.Max(0, used-sel)

	usedCells := int(math.Round((remUsed / total) * float64(barWidth)))
	selCells := 0
	if sel > 0 {
		selCells = maxInt(1, int(math.Round((sel/total)*float64(barWidth))))
	}
	if usedCells+selCells > barWidth {
		selCells = maxInt(0, barWidth-usedCells)
	}
	freeCells := maxInt(0, barWidth-usedCells-selCells)
	pctAfter := int(math.Round(((used - sel) / total) * 100))

	topLeft := DimStyle.Render("SRC  ") + InkStyle.Render(truncate(m.cfg.Source, maxInt(20, m.width-48)))
	reclaim := ""
	if selectedBytes > 0 {
		reclaim = "  " + GoldBoldStyle.Render("−"+utils.FormatBytes(selectedBytes)+" reclaim")
	}
	topRight := DimStyle.Render("USED ") + MutedStyle.Render(utils.FormatBytes(int64(m.diskSpace.UsedBytes))) +
		reclaim +
		"  " + DimStyle.Render("FREE ") + EmeraldStyle.Render(utils.FormatBytes(int64(m.diskSpace.FreeBytes)))

	pad := m.width - 2 - lipgloss.Width(topLeft) - lipgloss.Width(topRight)
	if pad < 2 {
		pad = 2
	}
	bar := DimStyle.Render(strings.Repeat("━", usedCells)) +
		GoldStyle.Render(strings.Repeat("━", selCells)) +
		BorderMutedStyle.Render(strings.Repeat("─", freeCells)) +
		DimStyle.Render(fmt.Sprintf("   %d%% projected", pctAfter))

	return " " + topLeft + strings.Repeat(" ", pad) + topRight + "\n " + bar
}

func (m *Model) viewSelection() string {
	selectedCount := len(m.getSelectedItems())
	selectedBytes := m.getSelectedTotalSize()
	var sections []string

	sections = append(sections, m.renderStorageBar(selectedBytes))

	// Active background / interrupted upload banner
	if m.activeOpSnap != nil && m.activeOpSnap.Op != nil {
		s := m.activeOpSnap
		borderCol := ColorAmber
		title := AmberStyle.Bold(true).Render("! INTERRUPTED UPLOAD FOUND")
		actions := PillGoldStyle.Render(" v ") + MutedStyle.Render(" resume")
		if s.Alive {
			borderCol = ColorEmerald
			title = EmeraldBoldStyle.Render("● BACKGROUND UPLOAD RUNNING")
			actions = PillGoldStyle.Render(" v ") + MutedStyle.Render(" view live   ") + PillCoralStyle.Render(" x ") + MutedStyle.Render(" stop")
		}
		meta := InkStyle.Render(fmt.Sprintf("  Op #%d · %d/%d verified", s.Op.ID, s.VerifiedCount, s.TotalItems))
		left := title + meta
		gap := (m.width - 4) - lipgloss.Width(left) - lipgloss.Width(actions)
		if gap < 2 {
			gap = 2
		}
		sections = append(sections, BoxFrame(m.width, borderCol, 1, 0).Render(left+strings.Repeat(" ", gap)+actions))
	}

	innerW := maxInt(32, m.width-4)
	typeCol := 0
	if m.width >= 66 {
		typeCol = 9
	}
	sizeCol := 10
	fixedCols := 4 + sizeCol + 1
	if typeCol > 0 {
		fixedCols += typeCol + 2
	}
	nameCol := maxInt(12, innerW-fixedCols)

	sortName := "NAME"
	if m.sortBy == scanner.SortBySize {
		sortName = "SIZE"
	} else if m.sortBy == scanner.SortByDate {
		sortName = "DATE"
	}
	arrow := "↑"
	if m.sortDesc {
		arrow = "↓"
	}

	var b strings.Builder
	// Toolbar
	tLeft := GoldBoldStyle.Render("MEDIA LIBRARY") + "  " +
		PillEmeraldStyle.Render(" "+m.activeLibrary+" ") + "  " +
		DimStyle.Render(fmt.Sprintf("%d/%d", len(m.visibleItems), len(m.allItems)))
	tRight := DimStyle.Render("SORT ") + PillStyle.Render(" "+sortName+" "+arrow+" ")
	tGap := innerW - lipgloss.Width(tLeft) - lipgloss.Width(tRight)
	if tGap < 2 {
		tGap = 2
	}
	b.WriteString(tLeft + strings.Repeat(" ", tGap) + tRight + "\n")

	if m.isSearching || m.searchInput.Value() != "" {
		b.WriteString("\n" + GoldBoldStyle.Render("⌕ ") + m.searchInput.View() + "\n")
	}

	// Column headers
	hdr := "    " + padRight("TITLE", nameCol)
	if typeCol > 0 {
		hdr += "  " + padRight("ITEMS", typeCol)
	}
	hdr += " " + padLeft("SIZE", sizeCol)
	b.WriteString("\n" + DimStyle.Render(hdr) + "\n")
	b.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n")

	listWindow := maxInt(5, m.height-16)
	if m.activeOpSnap != nil {
		listWindow = maxInt(4, listWindow-3)
	}

	switch {
	case m.isLoading:
		b.WriteString("\n " + m.spinner.View() + " " + MutedStyle.Render("Scanning media library and reading storage telemetry…") + "\n\n")
	case m.scanErr != "":
		b.WriteString("\n " + CoralBoldStyle.Render("✗ Couldn't scan media library") + "\n")
		b.WriteString(" " + MutedStyle.Render(m.scanErr) + "\n")
		b.WriteString(" " + DimStyle.Render("Press r to retry.") + "\n\n")
	case len(m.visibleItems) == 0:
		if m.searchInput.Value() != "" {
			b.WriteString("\n " + MutedStyle.Render(fmt.Sprintf("No items match %q.", m.searchInput.Value())) + "\n")
			b.WriteString(" " + DimStyle.Render("Press / to edit or clear your filter.") + "\n\n")
		} else {
			b.WriteString("\n " + MutedStyle.Render("No media items found in source directory.") + "\n")
			b.WriteString(" " + DimStyle.Render("Press r to rescan or l to switch libraries.") + "\n\n")
		}
	default:
		start := 0
		if len(m.visibleItems) > listWindow && m.cursor >= listWindow {
			start = m.cursor - listWindow + 1
		}
		end := len(m.visibleItems)
		if end > start+listWindow {
			end = start + listWindow
		}
		for i := start; i < end; i++ {
			it := m.visibleItems[i]
			isCursor := i == m.cursor
			isSel := m.selectedMap[it.RelativePath]

			prefix := "  "
			if isCursor {
				prefix = "› "
			}
			mark := "◇ "
			if isSel {
				mark = "◈ "
			}
			name := it.Name
			if it.Hardlinks > 1 {
				name += " !"
			}
			typeStr := "single"
			if it.IsDirectory {
				typeStr = fmt.Sprintf("%d files", it.FileCount)
			}

			rowText := prefix + mark + padRight(name, nameCol)
			if typeCol > 0 {
				rowText += "  " + padRight(typeStr, typeCol)
			}
			rowText += " " + padLeft(utils.FormatBytes(it.SizeBytes), sizeCol)

			if isCursor {
				rowStyle := lipgloss.NewStyle().
					Background(ColorSurfaceActive).
					Foreground(ColorInkStrong).
					Bold(true)
				b.WriteString(rowStyle.Render(rowText) + "\n")
			} else if isSel {
				b.WriteString(DimStyle.Render(prefix) + EmeraldStyle.Render(mark) + InkStyle.Render(padRight(name, nameCol)))
				if typeCol > 0 {
					b.WriteString(DimStyle.Render("  " + padRight(typeStr, typeCol)))
				}
				b.WriteString(GoldStyle.Bold(true).Render(" "+padLeft(utils.FormatBytes(it.SizeBytes), sizeCol)) + "\n")
			} else {
				b.WriteString(DimStyle.Render(prefix+mark) + MutedStyle.Render(padRight(name, nameCol)))
				if typeCol > 0 {
					b.WriteString(DimStyle.Render("  " + padRight(typeStr, typeCol)))
				}
				b.WriteString(MutedStyle.Render(" "+padLeft(utils.FormatBytes(it.SizeBytes), sizeCol)) + "\n")
			}
		}
	}

	b.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n")
	selText := DimStyle.Render("0 selected")
	if selectedCount > 0 {
		selText = EmeraldBoldStyle.Render(fmt.Sprintf("%d selected", selectedCount)) +
			DimStyle.Render("  ·  ") +
			GoldBoldStyle.Render(utils.FormatBytes(selectedBytes))
	}
	b.WriteString(selText)

	borderCol := ColorBorder
	if m.isSearching {
		borderCol = ColorBorderActive
	}
	sections = append(sections, BoxFrame(m.width, borderCol, 1, 0).Render(b.String()))

	if m.statusMsg != "" {
		sections = append(sections, " "+AmberStyle.Render("! "+m.statusMsg))
	}

	hints := []KeyHint{
		{"↑↓", "move"},
		{"Space", "select"},
		{"a", "all"},
		{"n", "none"},
		{"/", "search"},
		{"s", "sort"},
		{"l", "libraries"},
	}
	if m.activeOpSnap != nil {
		label := "resume"
		if m.activeOpSnap.Alive {
			label = "view bg"
		}
		hints = append(hints, KeyHint{"v", label})
	}
	hints = append(hints, KeyHint{"r", "rescan"}, KeyHint{"Enter", "plan"}, KeyHint{"q", "quit"})
	sections = append(sections, RenderKeyHints(hints))

	return strings.Join(sections, "\n")
}

func (m *Model) viewLibraries() string {
	innerW := maxInt(32, m.width-4)
	var b strings.Builder

	title := "MEDIA LIBRARIES"
	if m.libFormActive {
		title = "ADD CUSTOM LIBRARY"
	}
	left := GoldBoldStyle.Render(title) + "  " + DimStyle.Render(fmt.Sprintf("%d configured", len(m.libraries)))
	right := PillEmeraldStyle.Render(" active: " + m.activeLibrary + " ")
	gap := innerW - lipgloss.Width(left) - lipgloss.Width(right)
	if gap < 2 {
		gap = 2
	}
	b.WriteString(left + strings.Repeat(" ", gap) + right + "\n")
	b.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n\n")

	if m.libFormActive {
		b.WriteString(MutedStyle.Render("Saved to config.toml as a reusable profile (also works with --profile <name>).") + "\n\n")
		labels := [4]string{"NAME", "SOURCE PATH", "REMOTE", "REMOTE PATH"}
		for i, lbl := range labels {
			focused := m.libFormField == i
			if focused {
				b.WriteString(GoldBoldStyle.Render("› "+lbl) + "\n")
				b.WriteString("  " + m.libInputs[i].View() + "\n\n")
			} else {
				val := m.libInputs[i].Value()
				if val == "" {
					val = m.libInputs[i].Placeholder
				}
				b.WriteString(DimStyle.Render("  "+lbl) + "\n")
				b.WriteString("  " + MutedStyle.Render(val) + "\n\n")
			}
		}
		if m.libFormErr != "" {
			b.WriteString(CoralStyle.Render("✗ "+m.libFormErr) + "\n")
		}
	} else {
		nameCol := maxInt(12, minInt(20, innerW/4))
		metaCol := maxInt(16, innerW-nameCol-8)
		for i, lib := range m.libraries {
			isCursor := i == m.libCursor
			isActive := lib.Name == m.activeLibrary
			dest := lib.Remote + ":" + lib.RemotePath
			meta := truncate(lib.Source+"  →  "+dest, metaCol)
			prefix := "  "
			if isCursor {
				prefix = "› "
			}
			dot := "· "
			if isActive {
				dot = "● "
			}
			row := prefix + dot + padRight(lib.Name, nameCol) + "  " + padRight(meta, metaCol)
			if isCursor {
				b.WriteString(lipgloss.NewStyle().Background(ColorSurfaceActive).Foreground(ColorInkStrong).Bold(true).Render(row) + "\n")
			} else if isActive {
				b.WriteString(DimStyle.Render(prefix) + EmeraldStyle.Render(dot+padRight(lib.Name, nameCol)) + MutedStyle.Render("  "+meta) + "\n")
			} else {
				b.WriteString(DimStyle.Render(prefix+dot) + InkStyle.Render(padRight(lib.Name, nameCol)) + MutedStyle.Render("  "+meta) + "\n")
			}
		}
		if m.libStatus != "" {
			b.WriteString("\n" + EmeraldStyle.Render("✓ "+m.libStatus) + "\n")
		}
	}

	borderCol := ColorBorder
	if m.libFormActive {
		borderCol = ColorBorderActive
	}
	var hints []KeyHint
	if m.libFormActive {
		nextLabel := "next field"
		if m.libFormField == 3 {
			nextLabel = "save library"
		}
		hints = []KeyHint{{"Enter", nextLabel}, {"Tab", "next field"}, {"Esc", "cancel"}}
	} else {
		hints = []KeyHint{{"↑↓", "move"}, {"Enter", "switch"}, {"a / +", "add custom library"}, {"d", "delete"}, {"Esc", "back"}}
	}

	return BoxFrame(m.width, borderCol, 1, 1).Render(b.String()) + "\n" + RenderKeyHints(hints)
}

func (m *Model) viewPlan() string {
	selected := m.getSelectedItems()
	totalBytes := m.getSelectedTotalSize()
	totalFiles := 0
	hardlinks := 0
	dupCount := 0
	conflictCount := 0
	exactCount := 0

	for _, it := range selected {
		totalFiles += maxInt(1, it.FileCount)
		if it.Hardlinks > 1 {
			hardlinks++
		}
		if c, ok := m.remoteChecks[it.RelativePath]; ok {
			switch c.Status {
			case dedup.StatusDuplicateOtherPath:
				dupCount++
			case dedup.StatusSizeConflict:
				conflictCount++
			case dedup.StatusExactMatch:
				exactCount++
			}
		}
	}

	innerW := maxInt(32, m.width-6)
	badgeCol := 10
	nameCol := maxInt(16, innerW-badgeCol-15)

	var b strings.Builder
	left := GoldBoldStyle.Render("TRANSFER PLAN")
	if m.isCheckingRemote {
		left += "   " + m.spinner.View() + " " + MutedStyle.Render("checking remote…")
	}
	right := PillStyle.Render(fmt.Sprintf(" %d items · %d files · ", len(selected), totalFiles)) +
		GoldBoldStyle.Render(utils.FormatBytes(totalBytes)) + PillStyle.Render(" ")
	gap := innerW - lipgloss.Width(left) - lipgloss.Width(right)
	if gap < 2 {
		gap = 2
	}
	b.WriteString(left + strings.Repeat(" ", gap) + right + "\n\n")

	b.WriteString(DimStyle.Render("FROM  ") + InkStyle.Render(m.cfg.Source) + "\n")
	b.WriteString(DimStyle.Render("  TO  ") + EmeraldStyle.Render(m.cfg.RemoteDestination()) + "\n")
	b.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n\n")

	limit := 7
	for i, it := range selected {
		if i >= limit {
			b.WriteString(DimStyle.Render(fmt.Sprintf("  … and %d more item(s)\n", len(selected)-limit)))
			break
		}
		badge := DimStyle.Render(padRight("NEW", badgeCol))
		c, has := m.remoteChecks[it.RelativePath]
		if has {
			switch c.Status {
			case dedup.StatusExactMatch:
				badge = EmeraldBoldStyle.Render(padRight("EXISTS", badgeCol))
			case dedup.StatusSizeConflict:
				badge = AmberStyle.Bold(true).Render(padRight("CONFLICT", badgeCol))
			case dedup.StatusDuplicateOtherPath:
				badge = CoralBoldStyle.Render(padRight("DUPLICATE", badgeCol))
			}
		}
		b.WriteString(GoldSoftStyle.Render("◈ ") + InkStyle.Render(padRight(it.Name, nameCol)) + " " + badge + GoldStyle.Render(padLeft(utils.FormatBytes(it.SizeBytes), 11)) + "\n")
		if has && c.Status == dedup.StatusDuplicateOtherPath && c.MatchedPath != "" {
			b.WriteString(CoralStyle.Render("    ↳ matches "+truncate(c.MatchedPath, maxInt(16, innerW-14))) + "\n")
		} else if has && c.Status == dedup.StatusSizeConflict && c.RemoteSize > 0 {
			b.WriteString(AmberStyle.Render(fmt.Sprintf("    ↳ remote is %s (will overwrite)", utils.FormatBytes(c.RemoteSize))) + "\n")
		}
	}

	b.WriteString("\n")
	if m.remoteCheckErr != "" {
		b.WriteString(AmberStyle.Render("! Remote pre-check skipped: "+m.remoteCheckErr) + "\n")
	}
	if dupCount > 0 {
		b.WriteString(CoralBoldStyle.Render(fmt.Sprintf("! %d item(s) already exist on remote under another name (same size) — uploading will create a duplicate!", dupCount)) + "\n")
	}
	if conflictCount > 0 {
		b.WriteString(AmberStyle.Render(fmt.Sprintf("! %d item(s) have the same path with a different size (upload will overwrite).", conflictCount)) + "\n")
	}
	if exactCount > 0 {
		b.WriteString(EmeraldStyle.Render(fmt.Sprintf("✓ %d item(s) already match exact remote path & size (copy will skip and verify).", exactCount)) + "\n")
	}
	if hardlinks > 0 {
		b.WriteString(AmberStyle.Render(fmt.Sprintf("! %d item(s) have hardlinks — space frees once all links are removed.", hardlinks)) + "\n")
	}

	b.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n\n")
	b.WriteString(DimStyle.Render("PIPELINE GUARANTEE") + "\n")
	b.WriteString(EmeraldBoldStyle.Render("COPY  ─►  VERIFY (MD5 + size)  ─►  EXPLICIT CLEANUP") + "\n")
	b.WriteString(MutedStyle.Render("Originals stay untouched until verification passes and you type DELETE."))

	borderCol := ColorBorderActive
	if dupCount > 0 {
		borderCol = ColorCoral
	} else if conflictCount > 0 {
		borderCol = ColorAmber
	}

	startLabel := "start transfer"
	if dupCount > 0 {
		startLabel = "proceed anyway"
	}
	return BoxFrame(m.width, borderCol, 2, 1).Render(b.String()) + "\n" +
		RenderKeyHints([]KeyHint{{"y / Enter", startLabel}, {"n / Esc", "back"}, {"q", "quit"}})
}

func (m *Model) viewTransferring() string {
	sideBySide := m.width >= 86
	paneW := m.width
	if sideBySide {
		paneW = (m.width - 1) / 2
	}
	innerW := maxInt(26, paneW-4)
	maxLogs := maxInt(6, m.height-12)

	// Left panel: progress & telemetry
	var left strings.Builder
	opTag := ""
	if m.activeOp != nil {
		opTag = PillStyle.Render(fmt.Sprintf(" OP #%d ", m.activeOp.ID))
	}
	title := m.spinner.View() + " " + GoldBoldStyle.Render("TRANSFERRING")
	gap := innerW - lipgloss.Width(title) - lipgloss.Width(opTag)
	if gap < 2 {
		gap = 2
	}
	left.WriteString(title + strings.Repeat(" ", gap) + opTag + "\n\n")

	cur := m.currentFile
	if cur == "" {
		cur = "Preparing operation…"
	}
	left.WriteString(DimStyle.Render("ACTIVE FILE") + "\n")
	left.WriteString(InkStrongStyle.Render(truncate(cur, innerW)) + "\n\n")

	filePct := 0.0
	if m.currentTotal > 0 {
		filePct = float64(m.currentBytes) / float64(m.currentTotal)
	}
	left.WriteString(RenderProgressBar(filePct, innerW, ColorSky) + "\n")
	left.WriteString(MutedStyle.Render(fmt.Sprintf("%s / %s", utils.FormatBytes(m.currentBytes), utils.FormatBytes(m.currentTotal))) +
		"   " + SkyStyle.Render(utils.FormatSpeed(m.currentSpeed)) +
		DimStyle.Render(" · ") +
		MutedStyle.Render("ETA "+utils.FormatETA(m.currentETA)) + "\n\n")

	overallPct := 0.0
	if m.overallTotal > 0 {
		overallPct = float64(m.overallBytes) / float64(m.overallTotal)
	}
	left.WriteString(DimStyle.Render("BATCH PROGRESS") + "\n")
	left.WriteString(RenderProgressBar(overallPct, innerW, ColorGold) + "\n")
	left.WriteString(MutedStyle.Render(fmt.Sprintf("%s / %s", utils.FormatBytes(m.overallBytes), utils.FormatBytes(m.overallTotal))) + "\n\n")

	left.WriteString(EmeraldStyle.Render(fmt.Sprintf("✓ %d done", m.completedCount)) + "   " +
		SkyStyle.Render(fmt.Sprintf("↑ %d active", m.transferringCount)) + "   " +
		DimStyle.Render(fmt.Sprintf("· %d queued", m.pendingCount)))
	if m.failedCount > 0 {
		left.WriteString("   " + CoralBoldStyle.Render(fmt.Sprintf("✗ %d failed", m.failedCount)))
	}
	if m.statusMsg != "" {
		left.WriteString("\n\n" + AmberStyle.Render(truncate(m.statusMsg, innerW)))
	}

	leftBox := BoxFrame(paneW, ColorBorderActive, 1, 1).Render(left.String())

	// Right panel: live activity log
	var right strings.Builder
	right.WriteString(InkStrongStyle.Render("ACTIVITY LOG") + "\n")
	right.WriteString(BorderMutedStyle.Render(strings.Repeat("─", innerW)) + "\n")
	if len(m.logLines) == 0 {
		right.WriteString(DimStyle.Render("Waiting for transfer events…"))
	} else {
		start := 0
		if len(m.logLines) > maxLogs {
			start = len(m.logLines) - maxLogs
		}
		for i := start; i < len(m.logLines); i++ {
			right.WriteString(renderLogLine(m.logLines[i], innerW) + "\n")
		}
	}
	rightBox := BoxFrame(paneW, ColorBorder, 1, 1).Render(right.String())

	var main string
	if sideBySide {
		main = lipgloss.JoinHorizontal(lipgloss.Top, leftBox, " ", rightBox)
	} else {
		main = lipgloss.JoinVertical(lipgloss.Left, leftBox, rightBox)
	}

	hints := []KeyHint{{"d", "detach to background"}, {"Esc", "back to library"}, {"q", "cancel & quit"}}
	if m.watchingBgOp {
		hints = []KeyHint{{"Esc", "back to library"}, {"x", "stop upload"}, {"q", "quit"}}
	}
	return main + "\n" + RenderKeyHints(hints)
}

func (m *Model) viewDeleteConfirm() string {
	var totalBytes int64
	for _, it := range m.verifiedItems {
		totalBytes += it.SizeBytes
	}
	innerW := maxInt(32, m.width-6)
	nameCol := maxInt(16, innerW-16)

	var b strings.Builder
	b.WriteString(WarnBannerBadgeStyle.Render(" ⚠ LOCAL CLEANUP CONFIRMATION ") + "\n")
	b.WriteString(MutedStyle.Render(fmt.Sprintf("%d item(s) verified on ", len(m.verifiedItems))) +
		EmeraldStyle.Render(m.cfg.RemoteDestination()) + "\n\n")

	for i, it := range m.verifiedItems {
		if i >= 6 {
			b.WriteString(DimStyle.Render(fmt.Sprintf("  … and %d more verified item(s)\n", len(m.verifiedItems)-6)))
			break
		}
		b.WriteString(EmeraldStyle.Render("✓ ") + InkStyle.Render(padRight(it.Name, nameCol)) + GoldStyle.Render(padLeft(utils.FormatBytes(it.SizeBytes), 11)) + "\n")
	}

	b.WriteString("\n" + InkStrongStyle.Render("Space to reclaim: ") + EmeraldBoldStyle.Render(utils.FormatBytes(totalBytes)) + "\n")
	b.WriteString(DimStyle.Render("Remote copies remain untouched. Only verified local originals will be removed.") + "\n\n")

	if m.deleteError != "" {
		b.WriteString(CoralStyle.Render("✗ "+m.deleteError) + "\n\n")
	}

	b.WriteString(GoldBoldStyle.Render("Type DELETE to confirm: ") + m.deleteInput.View())

	return BoxFrame(m.width, ColorCoral, 2, 1).Render(b.String()) + "\n" +
		RenderKeyHints([]KeyHint{{"Enter", "confirm deletion"}, {"Esc", "skip & keep originals"}})
}

func (m *Model) viewFinished() string {
	var b strings.Builder
	borderCol := ColorEmerald

	switch {
	case m.detachedPID > 0:
		borderCol = ColorGold
		b.WriteString(GoldBoldStyle.Render("◆ MIGRATION DETACHED TO BACKGROUND") + "\n\n")
		b.WriteString(InkStyle.Render(fmt.Sprintf("Operation #%d is running safely in background (PID %d).", m.detachedOpID, m.detachedPID)) + "\n")
		b.WriteString(DimStyle.Render("Safe to close this terminal. Run `gmove` anytime and press `v` to view live progress & logs!"))
	case m.deleteResult != nil:
		b.WriteString(EmeraldBoldStyle.Render("✓ MIGRATION & CLEANUP COMPLETE") + "\n\n")
		b.WriteString(InkStyle.Render(fmt.Sprintf("Deleted %d verified local item(s).", m.deleteResult.DeletedCount)) + "\n")
		b.WriteString(GoldBoldStyle.Render(fmt.Sprintf("Reclaimed %s of local storage.", utils.FormatBytes(m.deleteResult.TotalBytesFreed))))
		if len(m.deleteResult.Failed) > 0 {
			b.WriteString("\n\n" + AmberStyle.Bold(true).Render(fmt.Sprintf("! %d item(s) preserved due to safety checks:", len(m.deleteResult.Failed))) + "\n")
			for _, f := range m.deleteResult.Failed {
				rel := ""
				if f.Item != nil {
					rel = f.Item.RelativePath
				}
				b.WriteString(MutedStyle.Render(fmt.Sprintf("  • %s: %s", rel, f.Reason)) + "\n")
			}
		}
	default:
		b.WriteString(EmeraldBoldStyle.Render("✓ TRANSFER & VERIFICATION COMPLETE") + "\n\n")
		msg := m.statusMsg
		if msg == "" {
			msg = "No local files were deleted. All originals preserved."
		}
		b.WriteString(MutedStyle.Render(msg))
	}

	return BoxFrame(m.width, borderCol, 2, 1).Render(b.String()) + "\n" +
		RenderKeyHints([]KeyHint{{"Enter / q", "exit"}})
}

func truncate(s string, maxLen int) string {
	if maxLen <= 3 {
		if len(s) > maxLen {
			return s[:maxInt(0, maxLen)]
		}
		return s
	}
	if len(s) <= maxLen {
		return s
	}
	return s[:maxLen-1] + "…"
}

func padRight(s string, w int) string {
	t := truncate(s, w)
	if len(t) < w {
		return t + strings.Repeat(" ", w-len(t))
	}
	return t
}

func padLeft(s string, w int) string {
	t := truncate(s, w)
	if len(t) < w {
		return strings.Repeat(" ", w-len(t)) + t
	}
	return t
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}
