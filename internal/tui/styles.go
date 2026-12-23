package tui

import (
	"fmt"
	"math"
	"strings"

	"github.com/charmbracelet/lipgloss"
)

// Obsidian & Champagne — Luxury Studio Console Palette
// Matches the React/Ink TUI design system pixel-for-pixel.
var (
	// Surfaces
	ColorSurfaceActive = lipgloss.Color("#1E2233")
	ColorSurfacePill   = lipgloss.Color("#262938")
	ColorSurfaceWarn   = lipgloss.Color("#2E2326")
	ColorSurfaceBrand  = lipgloss.Color("#252333")

	// Ink / Typography
	ColorInkStrong = lipgloss.Color("#F8FAFC")
	ColorInk       = lipgloss.Color("#E2E8F0")
	ColorMuted     = lipgloss.Color("#94A3B8")
	ColorDim       = lipgloss.Color("#5C6378")

	// Borders / Chrome
	ColorBorder       = lipgloss.Color("#32364A")
	ColorBorderMuted  = lipgloss.Color("#242736")
	ColorBorderActive = lipgloss.Color("#E5C07B")

	// Brand & Semantic Status
	ColorGold     = lipgloss.Color("#E5C07B")
	ColorGoldSoft = lipgloss.Color("#D1A960")
	ColorSky      = lipgloss.Color("#7AA2F7")
	ColorEmerald  = lipgloss.Color("#6EE7B7")
	ColorAmber    = lipgloss.Color("#F6C177")
	ColorCoral    = lipgloss.Color("#EB6F92")

	// Reusable styles
	BrandBadgeStyle = lipgloss.NewStyle().
			Background(ColorSurfaceBrand).
			Foreground(ColorGold).
			Bold(true)

	PillStyle = lipgloss.NewStyle().
			Background(ColorSurfacePill).
			Foreground(ColorMuted)

	PillGoldStyle = lipgloss.NewStyle().
			Background(ColorSurfacePill).
			Foreground(ColorGold).
			Bold(true)

	PillEmeraldStyle = lipgloss.NewStyle().
				Background(ColorSurfacePill).
				Foreground(ColorEmerald)

	PillCoralStyle = lipgloss.NewStyle().
			Background(ColorSurfacePill).
			Foreground(ColorCoral).
			Bold(true)

	WarnBannerBadgeStyle = lipgloss.NewStyle().
				Background(ColorSurfaceWarn).
				Foreground(ColorCoral).
				Bold(true)

	GoldBoldStyle    = lipgloss.NewStyle().Foreground(ColorGold).Bold(true)
	GoldStyle        = lipgloss.NewStyle().Foreground(ColorGold)
	GoldSoftStyle    = lipgloss.NewStyle().Foreground(ColorGoldSoft)
	InkStrongStyle   = lipgloss.NewStyle().Foreground(ColorInkStrong).Bold(true)
	InkStyle         = lipgloss.NewStyle().Foreground(ColorInk)
	MutedStyle       = lipgloss.NewStyle().Foreground(ColorMuted)
	DimStyle         = lipgloss.NewStyle().Foreground(ColorDim)
	BorderMutedStyle = lipgloss.NewStyle().Foreground(ColorBorderMuted)
	SkyStyle         = lipgloss.NewStyle().Foreground(ColorSky)
	EmeraldStyle     = lipgloss.NewStyle().Foreground(ColorEmerald)
	EmeraldBoldStyle = lipgloss.NewStyle().Foreground(ColorEmerald).Bold(true)
	AmberStyle       = lipgloss.NewStyle().Foreground(ColorAmber)
	CoralStyle       = lipgloss.NewStyle().Foreground(ColorCoral)
	CoralBoldStyle   = lipgloss.NewStyle().Foreground(ColorCoral).Bold(true)
)

// BoxFrame creates a rounded Lip Gloss box with the Obsidian & Champagne border.
func BoxFrame(width int, borderColor lipgloss.Color, padX, padY int) lipgloss.Style {
	innerW := width - 2 // subtract left/right border
	if innerW < 20 {
		innerW = 20
	}
	return lipgloss.NewStyle().
		Border(lipgloss.RoundedBorder()).
		BorderForeground(borderColor).
		Padding(padY, padX).
		Width(innerW)
}

// RenderProgressBar draws a sleek thin horizontal rule progress bar.
func RenderProgressBar(percent float64, width int, fillColor lipgloss.Color) string {
	barW := width - 7
	if barW < 10 {
		barW = 10
	}
	clamped := math.Max(0, math.Min(1, percent))
	filled := int(math.Round(clamped * float64(barW)))
	if filled > barW {
		filled = barW
	}
	empty := barW - filled

	fillStr := lipgloss.NewStyle().Foreground(fillColor).Render(strings.Repeat("━", filled))
	emptyStr := lipgloss.NewStyle().Foreground(ColorBorderMuted).Render(strings.Repeat("─", empty))
	pctStr := InkStrongStyle.Render(fmt.Sprintf("  %3d%%", int(math.Round(clamped*100))))
	return fillStr + emptyStr + pctStr
}

// RenderKeyHints renders dark keycap chips with Champagne Gold shortcut labels.
type KeyHint struct {
	Key   string
	Label string
}

func RenderKeyHints(hints []KeyHint) string {
	parts := make([]string, 0, len(hints))
	for _, h := range hints {
		chip := PillGoldStyle.Render(" " + h.Key + " ")
		lbl := DimStyle.Render(" " + h.Label)
		parts = append(parts, chip+lbl)
	}
	return " " + strings.Join(parts, "  ")
}

func renderLogLine(line string, maxLen int) string {
	if maxLen > 5 && len(line) > maxLen {
		line = line[:maxLen-1] + "…"
	}
	switch {
	case strings.Contains(line, "[VERIFIED]") || strings.Contains(line, "[SUCCESS]"):
		return EmeraldStyle.Render(line)
	case strings.Contains(line, "[FAILED]") || strings.Contains(line, "[ERROR]"):
		return CoralStyle.Render(line)
	case strings.Contains(line, "[VERIFY]") || strings.Contains(line, "[UPLOADED]") || strings.Contains(line, "[WARN]"):
		return AmberStyle.Render(line)
	case strings.Contains(line, "[START") || strings.Contains(line, "[TRANSFER]") || strings.Contains(line, "[BATCH]") || strings.Contains(line, "[PLAN]"):
		return GoldStyle.Render(line)
	case strings.Contains(line, "[rclone]"):
		return DimStyle.Render(line)
	default:
		return InkStyle.Render(line)
	}
}
