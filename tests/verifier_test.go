package tests

import (
	"context"
	"path/filepath"
	"testing"
	"time"

	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/AdmGenSameer/gmove/internal/database"
	"github.com/AdmGenSameer/gmove/internal/rclone"
	"github.com/AdmGenSameer/gmove/internal/verification"
)

func TestVerifierDestinationPaths(t *testing.T) {
	dbDir := t.TempDir()
	db, err := database.Open(filepath.Join(dbDir, "test.db"))
	if err != nil {
		t.Fatalf("failed to open db: %v", err)
	}
	defer db.Close()

	repo := database.NewRepository(db)
	mockClient := rclone.NewMockClient()
	verifier := verification.NewVerifier(mockClient, repo)

	opID, err := repo.CreateOperation(&database.Operation{
		StartedAt:   time.Now().UTC(),
		Status:      constants.StatusRunning,
		Source:      "/mnt/movies",
		Destination: "gdrive:Movies",
		TotalItems:  2,
		TotalFiles:  2,
	})
	if err != nil {
		t.Fatalf("failed to create op: %v", err)
	}

	items := []*database.TransferItem{
		{
			OperationID:        opID,
			Name:               "Drishyam.3.2026.mkv",
			IsDirectory:        false,
			RelativePath:       "Drishyam.3.2026.mkv",
			SourceAbsPath:      "/mnt/movies/Drishyam.3.2026.mkv",
			DestinationRelPath: "Drishyam.3.2026.mkv",
			SizeBytes:          1024,
			Status:             constants.StatusTransferred,
		},
		{
			OperationID:        opID,
			Name:               "The Wailing (2016)",
			IsDirectory:        true,
			RelativePath:       "The Wailing (2016)",
			SourceAbsPath:      "/mnt/movies/The Wailing (2016)",
			DestinationRelPath: "The Wailing (2016)",
			SizeBytes:          2048,
			Status:             constants.StatusTransferred,
		},
	}
	if err := repo.AddTransferItems(items); err != nil {
		t.Fatalf("failed to add items: %v", err)
	}

	// Single file must check against parent remote folder (matches rclone copy)
	if err := verifier.VerifyItem(context.Background(), items[0], "gdrive:Movies"); err != nil {
		t.Fatalf("single file verify failed: %v", err)
	}
	// Directory bundle must check against remote folder + relative path
	if err := verifier.VerifyItem(context.Background(), items[1], "gdrive:Movies"); err != nil {
		t.Fatalf("directory verify failed: %v", err)
	}

	if len(mockClient.RecordedArgs) != 2 {
		t.Fatalf("expected 2 check calls, got %d", len(mockClient.RecordedArgs))
	}

	if got := mockClient.RecordedArgs[0][2]; got != "gdrive:Movies" {
		t.Errorf("single file check dst = %q, want %q", got, "gdrive:Movies")
	}
	if got := mockClient.RecordedArgs[1][2]; got != "gdrive:Movies/The Wailing (2016)" {
		t.Errorf("directory check dst = %q, want %q", got, "gdrive:Movies/The Wailing (2016)")
	}
}
