using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;

internal static class GameWindow
{
    [StructLayout(LayoutKind.Sequential)]
    private struct Rect { public int Left, Top, Right, Bottom; }
    private delegate bool WindowCallback(IntPtr hwnd, IntPtr param);
    [DllImport("user32.dll")] private static extern bool EnumWindows(WindowCallback callback, IntPtr param);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr hwnd, StringBuilder text, int count);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hwnd);
    [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint processId);
    [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hwnd, out Rect rect);
    [DllImport("dwmapi.dll")] private static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out Rect rect, int size);
    [DllImport("user32.dll")] private static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    private static readonly Regex ProcessName = new Regex(@"^PathOfExile(?:2)?(?:_x64)?(?:_?(?:Steam|EGS))?$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    private sealed class Candidate { public IntPtr Handle; public string Name; public Rect Bounds; public bool Foreground; }

    private static void Reply(string status) { Console.WriteLine("{\"status\":\"" + status + "\"}"); }

    private static int Main()
    {
        try
        {
            try { SetThreadDpiAwarenessContext(new IntPtr(-4)); } catch (EntryPointNotFoundException) {}
            var candidates = new List<Candidate>();
            bool minimized = false, mismatch = false, denied = false, invalid = false;
            IntPtr foreground = GetForegroundWindow();
            if (!EnumWindows(delegate(IntPtr hwnd, IntPtr param)
            {
                if (!IsWindowVisible(hwnd)) return true;
                var title = new StringBuilder(256);
                GetWindowText(hwnd, title, title.Capacity);
                if (!String.Equals(title.ToString().Trim(), "Path of Exile 2", StringComparison.OrdinalIgnoreCase)) return true;
                uint pid;
                GetWindowThreadProcessId(hwnd, out pid);
                string name;
                try { using (Process process = Process.GetProcessById((int)pid)) { name = process.ProcessName; } }
                catch { denied = true; return true; }
                if (!ProcessName.IsMatch(name)) { mismatch = true; return true; }
                if (IsIconic(hwnd)) { minimized = true; return true; }
                Rect rect;
                if (DwmGetWindowAttribute(hwnd, 9, out rect, 16) != 0 && !GetWindowRect(hwnd, out rect)) { invalid = true; return true; }
                if (rect.Right <= rect.Left || rect.Bottom <= rect.Top) { invalid = true; return true; }
                candidates.Add(new Candidate { Handle = hwnd, Name = name, Bounds = rect, Foreground = foreground == hwnd });
                return true;
            }, IntPtr.Zero)) { Reply("enumeration_failed"); return 0; }
            if (candidates.Count == 0)
            {
                Reply(denied ? "access_denied" : minimized ? "minimized" : mismatch ? "unrecognized_process" : invalid ? "invalid_bounds" : "not_found");
                return 0;
            }
            Candidate game = candidates.Count == 1 ? candidates[0] : candidates.Find(c => c.Foreground);
            if (game == null) { Reply("multiple_windows"); return 0; }
            var r = game.Bounds;
            Console.WriteLine("{{\"status\":\"ok\",\"game\":{{\"handle\":{0},\"title\":\"Path of Exile 2\",\"process\":\"{1}\",\"x\":{2},\"y\":{3},\"width\":{4},\"height\":{5},\"minimized\":false,\"foreground\":{6}}}}}", game.Handle.ToInt64(), game.Name, r.Left, r.Top, r.Right-r.Left, r.Bottom-r.Top, game.Foreground ? "true" : "false");
            return 0;
        }
        catch { Reply("enumeration_failed"); return 0; }
    }
}
