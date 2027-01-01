using System.Runtime.InteropServices;

static class SleepNow {
  [DllImport("powrprof.dll", SetLastError = true)]
  static extern bool SetSuspendState(bool hibernate, bool forceCritical, bool disableWakeEvent);

  static int Main() {
    return SetSuspendState(false, false, false) ? 0 : Marshal.GetLastWin32Error();
  }
}
