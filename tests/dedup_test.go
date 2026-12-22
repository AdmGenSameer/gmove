package tests

import (
	"context"
	"testing"

	"github.com/AdmGenSameer/gmove/internal/dedup"
	"github.com/AdmGenSameer/gmove/internal/rclone"
	"github.com/AdmGenSameer/gmove/internal/scanner"
)

func TestDedupCheckerAnalyze(t *testing.T) {
	const justMercySize int64 = 38817617514
	const arrivalSize int64 = 14600000000
	const bladeLocalSize int64 = 48100000000
	const bladeRemoteSize int64 = 30000000000

	mock := rclone.NewMockClient()
	mock.RemoteFiles = map[string]*rclone.RemoteFileItem{
		"gdrive:Movies/Just Mercy (2019)/Just Mercy (2019) - Remux-1080p.mkv": {
			Path: "Just Mercy (2019)/Just Mercy (2019) - Remux-1080p.mkv",
			Name: "Just Mercy (2019) - Remux-1080p.mkv",
			Size: justMercySize,
		},
		"gdrive:Movies/Arrival.2016.mkv": {
			Path: "Arrival.2016.mkv",
			Name: "Arrival.2016.mkv",
			Size: arrivalSize,
		},
		"gdrive:Movies/Blade.Runner.2049.mkv": {
			Path: "Blade.Runner.2049.mkv",
			Name: "Blade.Runner.2049.mkv",
			Size: bladeRemoteSize,
		},
		"gdrive:Movies/Other/RARBG.txt": {
			Path: "Other/RARBG.txt",
			Name: "RARBG.txt",
			Size: 31, // must NOT trigger false duplicate
		},
	}

	items := []*scanner.MediaItem{
		{
			Name:         "Just.Mercy.2019.1080p.BluRay.REMUX",
			IsDirectory:  true,
			RelativePath: "Just.Mercy.2019.1080p.BluRay.REMUX",
			SizeBytes:    justMercySize + 31,
			Files: []*scanner.FileDetail{
				{RelativePath: "Just.Mercy.2019.1080p.BluRay.REMUX/Just.Mercy.mkv", SizeBytes: justMercySize, IsMedia: true},
				{RelativePath: "Just.Mercy.2019.1080p.BluRay.REMUX/RARBG.txt", SizeBytes: 31, IsMedia: false},
			},
		},
		{
			Name:         "Arrival.2016.mkv",
			IsDirectory:  false,
			RelativePath: "Arrival.2016.mkv",
			SizeBytes:    arrivalSize,
		},
		{
			Name:         "Blade.Runner.2049.mkv",
			IsDirectory:  false,
			RelativePath: "Blade.Runner.2049.mkv",
			SizeBytes:    bladeLocalSize,
		},
		{
			Name:         "Dune.Part.Two.mkv",
			IsDirectory:  false,
			RelativePath: "Dune.Part.Two.mkv",
			SizeBytes:    64000000000,
		},
	}

	checker := dedup.NewChecker(mock)
	results, err := checker.Analyze(context.Background(), "gdrive:Movies", items)
	if err != nil {
		t.Fatalf("Analyze failed: %v", err)
	}
	if len(results) != 4 {
		t.Fatalf("expected 4 results, got %d", len(results))
	}

	want := []dedup.Status{
		dedup.StatusDuplicateOtherPath,
		dedup.StatusExactMatch,
		dedup.StatusSizeConflict,
		dedup.StatusNew,
	}
	for i, w := range want {
		if results[i].Status != w {
			t.Errorf("item %s: got status %s, want %s", results[i].RelativePath, results[i].Status, w)
		}
	}
	if results[0].MatchedPath != "Just Mercy (2019)/Just Mercy (2019) - Remux-1080p.mkv" {
		t.Errorf("unexpected matched path for Just.Mercy: %q", results[0].MatchedPath)
	}
}
