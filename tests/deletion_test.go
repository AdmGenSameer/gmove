package tests

import (
	"os"
	"path/filepath"
	"syscall"
	"testing"
	"time"

	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/AdmGenSameer/gmove/internal/database"
	"github.com/AdmGenSameer/gmove/internal/deletion"
	"github.com/AdmGenSameer/gmove/internal/safety"
)

func TestDeleter(t *testing.T) {
	tempSource := t.TempDir()
	dbDir := t.TempDir()
	dbPath := filepath.Join(dbDir, "test.db")

	db, err := database.Open(dbPath)
	if err != nil {
		t.Fatalf("failed to open database: %v", err)
	}
	defer db.Close()

	repo := database.NewRepository(db)
	val, err := safety.NewValidator(tempSource)
	if err != nil {
		t.Fatalf("failed to create validator: %v", err)
	}
	del := deletion.NewDeleter(repo, val, tempSource)

	// Create operation
	opID, err := repo.CreateOperation(&database.Operation{
		StartedAt:   time.Now().UTC(),
		Status:      constants.StatusRunning,
		Source:      tempSource,
		Destination: "gdrive:Movies",
		TotalItems:  2,
		TotalFiles:  2,
	})
	if err != nil {
		t.Fatalf("failed to create op: %v", err)
	}

	// Create real file on disk
	filePath1 := filepath.Join(tempSource, "verified_movie.mkv")
	content := []byte("dummy video verified")
	if err := os.WriteFile(filePath1, content, 0644); err != nil {
		t.Fatalf("failed to create file: %v", err)
	}
	fi, _ := os.Stat(filePath1)
	var inode, dev uint64
	if stat, ok := fi.Sys().(*syscall.Stat_t); ok {
		inode = uint64(stat.Ino)
		dev = uint64(stat.Dev)
	}

	// Add verified item to DB
	items := []*database.TransferItem{
		{
			OperationID:        opID,
			Name:               "verified_movie.mkv",
			SourceAbsPath:      filePath1,
			DestinationRelPath: "verified_movie.mkv",
			SizeBytes:          fi.Size(),
			MtimeEpoch:         fi.ModTime().Unix(),
			Inode:              inode,
			DeviceID:           dev,
			Status:             constants.StatusVerified,
			VerificationStatus: constants.VerifMatched,
		},
		{
			OperationID:        opID,
			Name:               "unverified_movie.mkv",
			SourceAbsPath:      filepath.Join(tempSource, "unverified_movie.mkv"),
			DestinationRelPath: "unverified_movie.mkv",
			SizeBytes:          100,
			MtimeEpoch:         time.Now().Unix(),
			Status:             constants.StatusTransferred, // NOT VERIFIED!
			VerificationStatus: constants.VerifUnverified,
		},
	}
	if err := repo.AddTransferItems(items); err != nil {
		t.Fatalf("failed to add items: %v", err)
	}

	// 1. Rejection if token is not DELETE
	badReq := &deletion.DeleteRequest{
		OperationID:       opID,
		ItemIDs:           []int64{items[0].ID},
		ConfirmationToken: "yes",
	}
	if _, err := del.Execute(badReq); err == nil {
		t.Errorf("expected rejection for token 'yes', got nil")
	}

	// 2. Rejection if status is not VERIFIED
	unverifiedReq := &deletion.DeleteRequest{
		OperationID:       opID,
		ItemIDs:           []int64{items[1].ID},
		ConfirmationToken: "DELETE",
	}
	res, err := del.Execute(unverifiedReq)
	if err != nil {
		t.Fatalf("unexpected execution error: %v", err)
	}
	if len(res.Failed) != 1 || res.DeletedCount != 0 {
		t.Errorf("expected failure for unverified item, got deleted count %d", res.DeletedCount)
	}

	// 3. Successful deletion of verified item with exact token 'DELETE'
	validReq := &deletion.DeleteRequest{
		OperationID:       opID,
		ItemIDs:           []int64{items[0].ID},
		ConfirmationToken: "DELETE",
	}
	res, err = del.Execute(validReq)
	if err != nil {
		t.Fatalf("execution error: %v", err)
	}
	if res.DeletedCount != 1 {
		t.Errorf("expected 1 deleted item, got %d", res.DeletedCount)
	}
	if _, err := os.Stat(filePath1); !os.IsNotExist(err) {
		t.Errorf("expected file to be deleted from disk, but it still exists")
	}

	// Verify DB status is now DELETED
	updatedItem, err := repo.GetTransferItem(items[0].ID)
	if err != nil {
		t.Fatalf("failed to fetch item: %v", err)
	}
	if updatedItem.Status != constants.StatusDeleted {
		t.Errorf("expected status DELETED, got %s", updatedItem.Status)
	}
	if updatedItem.DeletedAt == nil {
		t.Errorf("expected non-nil deleted_at timestamp")
	}
}

func TestDeleterDirectoryBundle(t *testing.T) {
	tempSource := t.TempDir()
	dbDir := t.TempDir()
	dbPath := filepath.Join(dbDir, "test.db")

	db, err := database.Open(dbPath)
	if err != nil {
		t.Fatalf("failed to open database: %v", err)
	}
	defer db.Close()

	repo := database.NewRepository(db)
	val, err := safety.NewValidator(tempSource)
	if err != nil {
		t.Fatalf("failed to create validator: %v", err)
	}
	del := deletion.NewDeleter(repo, val, tempSource)

	opID, err := repo.CreateOperation(&database.Operation{
		StartedAt:   time.Now().UTC(),
		Status:      constants.StatusRunning,
		Source:      tempSource,
		Destination: "gdrive:Movies",
		TotalItems:  2,
		TotalFiles:  3,
	})
	if err != nil {
		t.Fatalf("failed to create op: %v", err)
	}

	// Create verified movie directory bundle (media + sidecar)
	bundleDir := filepath.Join(tempSource, "The Wailing (2016)")
	if err := os.MkdirAll(bundleDir, 0755); err != nil {
		t.Fatalf("failed to create bundle dir: %v", err)
	}
	videoPath := filepath.Join(bundleDir, "The.Wailing.2016.mkv")
	subPath := filepath.Join(bundleDir, "The.Wailing.2016.srt")
	videoData := []byte("fake video stream bytes for directory bundle")
	subData := []byte("1\n00:00:01,000 --> 00:00:02,000\nHello\n")
	if err := os.WriteFile(videoPath, videoData, 0644); err != nil {
		t.Fatalf("failed to write video: %v", err)
	}
	if err := os.WriteFile(subPath, subData, 0644); err != nil {
		t.Fatalf("failed to write subtitle: %v", err)
	}

	vInfo, _ := os.Stat(videoPath)
	sInfo, _ := os.Stat(subPath)
	dInfo, _ := os.Stat(bundleDir)
	latestMtime := vInfo.ModTime().Unix()
	if sInfo.ModTime().Unix() > latestMtime {
		latestMtime = sInfo.ModTime().Unix()
	}
	var dirInode, dirDev uint64
	if stat, ok := dInfo.Sys().(*syscall.Stat_t); ok {
		dirInode = uint64(stat.Ino)
		dirDev = uint64(stat.Dev)
	}

	// Create a second directory bundle that drifts after scan
	driftDir := filepath.Join(tempSource, "Skyfall (2012)")
	if err := os.MkdirAll(driftDir, 0755); err != nil {
		t.Fatalf("failed to create drift dir: %v", err)
	}
	driftVideo := filepath.Join(driftDir, "Skyfall.2012.mkv")
	if err := os.WriteFile(driftVideo, []byte("original"), 0644); err != nil {
		t.Fatalf("failed to write drift video: %v", err)
	}
	driftInfo, _ := os.Stat(driftVideo)

	items := []*database.TransferItem{
		{
			OperationID:        opID,
			Name:               "The Wailing (2016)",
			IsDirectory:        true,
			RelativePath:       "The Wailing (2016)",
			SourceAbsPath:      bundleDir,
			DestinationRelPath: "The Wailing (2016)",
			SizeBytes:          vInfo.Size() + sInfo.Size(),
			MtimeEpoch:         latestMtime,
			Inode:              dirInode,
			DeviceID:           dirDev,
			Status:             constants.StatusVerified,
			VerificationStatus: constants.VerifMatched,
		},
		{
			OperationID:        opID,
			Name:               "Skyfall (2012)",
			IsDirectory:        true,
			RelativePath:       "Skyfall (2012)",
			SourceAbsPath:      driftDir,
			DestinationRelPath: "Skyfall (2012)",
			SizeBytes:          driftInfo.Size() + 999, // simulated drift
			MtimeEpoch:         driftInfo.ModTime().Unix(),
			Status:             constants.StatusVerified,
			VerificationStatus: constants.VerifMatched,
		},
	}
	if err := repo.AddTransferItems(items); err != nil {
		t.Fatalf("failed to add items: %v", err)
	}

	res, err := del.Execute(&deletion.DeleteRequest{
		OperationID:       opID,
		ItemIDs:           []int64{items[0].ID, items[1].ID},
		ConfirmationToken: "DELETE",
	})
	if err != nil {
		t.Fatalf("unexpected execution error: %v", err)
	}

	if res.DeletedCount != 1 {
		t.Fatalf("expected 1 deleted bundle, got %d (failed: %d)", res.DeletedCount, len(res.Failed))
	}
	if len(res.Failed) != 1 {
		t.Fatalf("expected 1 failed drifted bundle, got %d", len(res.Failed))
	}
	if _, err := os.Stat(bundleDir); !os.IsNotExist(err) {
		t.Errorf("expected verified directory bundle to be deleted")
	}
	if _, err := os.Stat(driftDir); err != nil {
		t.Errorf("expected drifted directory bundle to be preserved, got err: %v", err)
	}
}
