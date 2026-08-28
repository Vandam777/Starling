# SQLite helpers for Starling. Uses Windows-bundled winsqlite3.dll (no extra install).
# Database lives in %LOCALAPPDATA%\Starling — never under the web root.

$script:StarlingDb = $null
$script:StarlingDbPath = $null
$script:StarlingDataDir = $null

if (-not ([System.Management.Automation.PSTypeName]"StarlingKvDb").Type) {
  Add-Type -Language CSharp -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public sealed class StarlingKvDb : IDisposable {
  const int SQLITE_OK = 0;
  const int SQLITE_ROW = 100;
  const int SQLITE_DONE = 101;
  const int SQLITE_OPEN_READWRITE = 2;
  const int SQLITE_OPEN_CREATE = 4;
  static readonly IntPtr SQLITE_TRANSIENT = new IntPtr(-1);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern IntPtr LoadLibrary(string path);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_open_v2(byte[] filename, out IntPtr db, int flags, IntPtr vfs);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_close(IntPtr db);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_exec(IntPtr db, byte[] sql, IntPtr cb, IntPtr arg, out IntPtr err);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_prepare_v2(IntPtr db, byte[] sql, int nByte, out IntPtr stmt, IntPtr tail);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_bind_text(IntPtr stmt, int index, byte[] value, int n, IntPtr destructor);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_step(IntPtr stmt);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern IntPtr sqlite3_column_text(IntPtr stmt, int col);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_column_bytes(IntPtr stmt, int col);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_finalize(IntPtr stmt);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern IntPtr sqlite3_errmsg(IntPtr db);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern int sqlite3_busy_timeout(IntPtr db, int ms);

  [DllImport("winsqlite3", CallingConvention = CallingConvention.Cdecl)]
  static extern void sqlite3_free(IntPtr p);

  static bool nativeLoaded;

  readonly object gate = new object();
  IntPtr db = IntPtr.Zero;

  public string Path { get; private set; }

  public static void LoadNative(string dllPath) {
    if (nativeLoaded) return;
    IntPtr handle = LoadLibrary(dllPath);
    if (handle == IntPtr.Zero) {
      throw new Exception("Could not load " + dllPath + " (err " + Marshal.GetLastWin32Error() + ")");
    }
    nativeLoaded = true;
  }

  static byte[] Utf8z(string s) {
    byte[] b = Encoding.UTF8.GetBytes(s ?? "");
    byte[] z = new byte[b.Length + 1];
    Buffer.BlockCopy(b, 0, z, 0, b.Length);
    return z;
  }

  static byte[] Utf8(string s) {
    return Encoding.UTF8.GetBytes(s ?? "");
  }

  static string PtrUtf8(IntPtr p) {
    if (p == IntPtr.Zero) return "";
    int n = 0;
    while (Marshal.ReadByte(p, n) != 0) n++;
    if (n == 0) return "";
    byte[] buf = new byte[n];
    Marshal.Copy(p, buf, 0, n);
    return Encoding.UTF8.GetString(buf);
  }

  static string ColumnText(IntPtr stmt, int col) {
    IntPtr p = sqlite3_column_text(stmt, col);
    if (p == IntPtr.Zero) return "";
    int n = sqlite3_column_bytes(stmt, col);
    if (n <= 0) return "";
    byte[] buf = new byte[n];
    Marshal.Copy(p, buf, 0, n);
    return Encoding.UTF8.GetString(buf);
  }

  string Err() {
    return PtrUtf8(sqlite3_errmsg(db));
  }

  void Check(int rc, string what) {
    if (rc == SQLITE_OK || rc == SQLITE_ROW || rc == SQLITE_DONE) return;
    throw new Exception(what + " failed (" + rc + "): " + Err());
  }

  public StarlingKvDb(string path) {
    Path = path;
    int rc = sqlite3_open_v2(Utf8z(path), out db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE, IntPtr.Zero);
    if (rc != SQLITE_OK) {
      string msg = db != IntPtr.Zero ? Err() : "open error " + rc;
      if (db != IntPtr.Zero) sqlite3_close(db);
      db = IntPtr.Zero;
      throw new Exception("sqlite open failed: " + msg);
    }
    sqlite3_busy_timeout(db, 5000);
    Exec(
      "PRAGMA journal_mode=WAL;" +
      "PRAGMA synchronous=NORMAL;" +
      "PRAGMA foreign_keys=ON;" +
      "CREATE TABLE IF NOT EXISTS kv (" +
      "  key TEXT PRIMARY KEY NOT NULL," +
      "  value TEXT NOT NULL," +
      "  updated_at TEXT NOT NULL" +
      ");"
    );
  }

  public void Exec(string sql) {
    lock (gate) {
      IntPtr err = IntPtr.Zero;
      int rc = sqlite3_exec(db, Utf8z(sql), IntPtr.Zero, IntPtr.Zero, out err);
      if (rc != SQLITE_OK) {
        string msg = err != IntPtr.Zero ? PtrUtf8(err) : Err();
        if (err != IntPtr.Zero) sqlite3_free(err);
        throw new Exception("sqlite exec failed: " + msg);
      }
      if (err != IntPtr.Zero) sqlite3_free(err);
    }
  }

  public void Checkpoint() {
    try { Exec("PRAGMA wal_checkpoint(TRUNCATE);"); } catch { }
  }

  public Dictionary<string, string> GetAll() {
    lock (gate) {
      var result = new Dictionary<string, string>();
      IntPtr stmt;
      Check(sqlite3_prepare_v2(db, Utf8z("SELECT key, value FROM kv"), -1, out stmt, IntPtr.Zero), "prepare");
      try {
        int rc;
        while ((rc = sqlite3_step(stmt)) == SQLITE_ROW) {
          result[ColumnText(stmt, 0)] = ColumnText(stmt, 1);
        }
        if (rc != SQLITE_DONE) Check(rc, "step");
      } finally {
        sqlite3_finalize(stmt);
      }
      return result;
    }
  }

  public int Count() {
    lock (gate) {
      IntPtr stmt;
      Check(sqlite3_prepare_v2(db, Utf8z("SELECT COUNT(*) FROM kv"), -1, out stmt, IntPtr.Zero), "prepare");
      try {
        Check(sqlite3_step(stmt), "step");
        return Convert.ToInt32(ColumnText(stmt, 0));
      } finally {
        sqlite3_finalize(stmt);
      }
    }
  }

  void BindText(IntPtr stmt, int index, string value) {
    byte[] bytes = Utf8(value);
    Check(sqlite3_bind_text(stmt, index, bytes, bytes.Length, SQLITE_TRANSIENT), "bind");
  }

  public void Apply(Dictionary<string, string> upserts, IList<string> deletes) {
    lock (gate) {
      ExecUnlocked("BEGIN IMMEDIATE;");
      try {
        if (deletes != null) {
          foreach (string key in deletes) {
            if (string.IsNullOrEmpty(key)) continue;
            IntPtr stmt;
            Check(sqlite3_prepare_v2(db, Utf8z("DELETE FROM kv WHERE key = ?"), -1, out stmt, IntPtr.Zero), "prepare");
            try {
              BindText(stmt, 1, key);
              int rc = sqlite3_step(stmt);
              if (rc != SQLITE_DONE) Check(rc, "delete");
            } finally {
              sqlite3_finalize(stmt);
            }
          }
        }
        if (upserts != null) {
          string now = DateTime.UtcNow.ToString("o");
          foreach (KeyValuePair<string, string> pair in upserts) {
            if (string.IsNullOrEmpty(pair.Key)) continue;
            IntPtr stmt;
            Check(
              sqlite3_prepare_v2(
                db,
                Utf8z("INSERT OR REPLACE INTO kv(key, value, updated_at) VALUES(?,?,?)"),
                -1,
                out stmt,
                IntPtr.Zero
              ),
              "prepare"
            );
            try {
              BindText(stmt, 1, pair.Key);
              BindText(stmt, 2, pair.Value ?? "");
              BindText(stmt, 3, now);
              int rc = sqlite3_step(stmt);
              if (rc != SQLITE_DONE) Check(rc, "upsert");
            } finally {
              sqlite3_finalize(stmt);
            }
          }
        }
        ExecUnlocked("COMMIT;");
      } catch {
        try { ExecUnlocked("ROLLBACK;"); } catch { }
        throw;
      }
    }
  }

  void ExecUnlocked(string sql) {
    IntPtr err = IntPtr.Zero;
    int rc = sqlite3_exec(db, Utf8z(sql), IntPtr.Zero, IntPtr.Zero, out err);
    if (rc != SQLITE_OK) {
      string msg = err != IntPtr.Zero ? PtrUtf8(err) : Err();
      if (err != IntPtr.Zero) sqlite3_free(err);
      throw new Exception("sqlite exec failed: " + msg);
    }
    if (err != IntPtr.Zero) sqlite3_free(err);
  }

  public void Dispose() {
    lock (gate) {
      if (db != IntPtr.Zero) {
        try { Checkpoint(); } catch { }
        sqlite3_close(db);
        db = IntPtr.Zero;
      }
    }
  }
}
"@
}

function Get-StarlingDataDir {
  Join-Path $env:LOCALAPPDATA "Starling"
}

function Protect-StarlingDataDir {
  param([string]$Dir)
  try {
    $who = [Security.Principal.WindowsIdentity]::GetCurrent().Name
    & icacls.exe $Dir /inheritance:r /grant:r "${who}:(OI)(CI)F" 2>$null | Out-Null
  } catch {
    # Directory still works with default user ACLs if tightening fails.
  }
}

function Backup-StarlingDatabase {
  param(
    [string]$DbPath,
    [string]$BackupDir
  )
  if (-not (Test-Path $DbPath)) { return }
  if ((Get-Item $DbPath).Length -le 0) { return }
  New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
  if ($script:StarlingDb) {
    try { $script:StarlingDb.Checkpoint() } catch { }
  }
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $dest = Join-Path $BackupDir "starling-$stamp.sqlite"
  Copy-Item -LiteralPath $DbPath -Destination $dest -Force
  Get-ChildItem -LiteralPath $BackupDir -Filter "starling-*.sqlite" |
    Sort-Object LastWriteTime -Descending |
    Select-Object -Skip 7 |
    Remove-Item -Force -ErrorAction SilentlyContinue
}

function Initialize-StarlingDb {
  $dir = Get-StarlingDataDir
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  Protect-StarlingDataDir -Dir $dir

  $dll = Join-Path $env:WINDIR "System32\winsqlite3.dll"
  if (-not (Test-Path $dll)) {
    throw "Windows SQLite library not found: $dll"
  }
  [StarlingKvDb]::LoadNative($dll)

  $dbPath = Join-Path $dir "starling.sqlite"
  $backupDir = Join-Path $dir "backups"
  $existed = Test-Path -LiteralPath $dbPath

  $script:StarlingDataDir = $dir
  $script:StarlingDbPath = $dbPath
  $script:StarlingDb = New-Object StarlingKvDb $dbPath
  if ($existed) {
    Backup-StarlingDatabase -DbPath $dbPath -BackupDir $backupDir
  }
}

function Get-StarlingKvAll {
  $script:StarlingDb.GetAll()
}

function Get-StarlingDbInfo {
  $info = New-Object "System.Collections.Generic.Dictionary[string,object]"
  $info["ok"] = $true
  $info["engine"] = "winsqlite3"
  $info["path"] = [string]$script:StarlingDbPath
  $info["keys"] = [int]$script:StarlingDb.Count()
  return $info
}

function Set-StarlingKvApply {
  param(
    [hashtable]$Items,
    [string[]]$DeleteKeys
  )
  $upserts = New-Object "System.Collections.Generic.Dictionary[string,string]"
  if ($Items) {
    foreach ($key in $Items.Keys) {
      $upserts[$key] = [string]$Items[$key]
    }
  }
  $deletes = New-Object "System.Collections.Generic.List[string]"
  if ($DeleteKeys) {
    foreach ($key in $DeleteKeys) { $deletes.Add([string]$key) }
  }
  $script:StarlingDb.Apply($upserts, $deletes) | Out-Null
}

function Close-StarlingDb {
  if ($script:StarlingDb) {
    $script:StarlingDb.Dispose()
    $script:StarlingDb = $null
  }
}
