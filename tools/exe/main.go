// ステラテンペスト Windows版。中に持っているゲーム(HTML)を取り出し、
// Windowsに入っているEdge(なければChrome)のアプリ用ウィンドウで開く。
package main

import (
	_ "embed"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

//go:embed game.html
var game []byte

func message(s string) {
	t, _ := syscall.UTF16PtrFromString(s)
	c, _ := syscall.UTF16PtrFromString("ステラテンペスト")
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x10)
}

func main() {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = os.TempDir()
	}
	dir := filepath.Join(base, "StellaTempest")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		message("保存先のフォルダを作れませんでした。\n" + err.Error())
		return
	}
	page := filepath.Join(dir, "game.html")
	if err := os.WriteFile(page, game, 0o644); err != nil {
		message("ゲームを書き出せませんでした。\n" + err.Error())
		return
	}
	u := (&url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(page)}).String()
	args := []string{"--app=" + u, "--user-data-dir=" + filepath.Join(dir, "profile"), "--window-size=460,860",
		"--no-first-run", "--no-default-browser-check", "--autoplay-policy=no-user-gesture-required"}
	for _, root := range []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), base} {
		for _, rel := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
			p := filepath.Join(root, rel)
			if _, err := os.Stat(p); root != "" && err == nil {
				if exec.Command(p, args...).Start() == nil {
					return
				}
			}
		}
	}
	// どちらも見つからないときは、いつものブラウザで開く
	if err := exec.Command("rundll32", "url.dll,FileProtocolHandler", page).Start(); err != nil {
		message("ブラウザを開けませんでした。\n" + page)
	}
}
