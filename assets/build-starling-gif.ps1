# Sand emerges from center, clumps into river streams, forms eagle, blinks + wind,
# holds 20s, then bursts into sand, clumps into a river, and fades into white.
# Transparent background.
$ErrorActionPreference = "Stop"

$root = "C:\Users\donov\.cursor\projects\empty-window\assets"
$sourcePath = Join-Path $root "eagle-head-silhouette.png"
$formedPath = Join-Path $root "starling-profile-128.png"
$outGif = Join-Path $root "starling-logo.gif"
$frameDir = Join-Path $root "starling-gif-frames"
$ffmpeg = "C:\Users\donov\.cursor\projects\empty-window\.tools\ffmpeg-7.1.1-essentials_build\bin\ffmpeg.exe"

$size = 160
$particleCount = 14000
$fps = 12
$swirlFrames = 56
$formFrames = 38
$settleFrames = 4
$aliveFrames = 48
$holdFrames = 240
$dissolveFrames = 90
$holdCentiseconds = 8

$totalFrames = $swirlFrames + $formFrames + $settleFrames + $aliveFrames + $holdFrames + $dissolveFrames

if (-not (Test-Path $sourcePath)) { throw "Missing $sourcePath" }
if (-not (Test-Path $ffmpeg)) { throw "Missing ffmpeg at $ffmpeg" }

# Normalize source to PNG if WebP/JPEG
$magic = [System.IO.File]::ReadAllBytes($sourcePath)
if ($magic.Length -ge 4) {
  $isWebp = ($magic[0] -eq 0x52 -and $magic[1] -eq 0x49 -and $magic[2] -eq 0x46 -and $magic[3] -eq 0x46)
  $isJpeg = ($magic[0] -eq 0xFF -and $magic[1] -eq 0xD8)
  if ($isWebp -or $isJpeg) {
    Write-Host "Converting source to PNG..."
    $converted = Join-Path $root "eagle-head-silhouette-converted.png"
    & $ffmpeg -y -i $sourcePath -frames:v 1 $converted | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Source conversion failed" }
    Move-Item -Force $converted $sourcePath
  }
}

if (Test-Path $frameDir) { Remove-Item $frameDir -Recurse -Force }
New-Item -ItemType Directory -Path $frameDir | Out-Null

$typeName = "StarlingGifCycle_" + [Guid]::NewGuid().ToString("N").Substring(0, 8)

Write-Host "Compiling sand-cycle renderer ($typeName)..."
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Collections.Generic;

public static class $typeName {
  public static void Render(
    string sourcePath, string formedPath, string frameDir, int size, int particleCount,
    int swirlFrames, int formFrames, int settleFrames,
    int aliveFrames, int holdFrames, int dissolveFrames
  ) {
    using (var pre = PreprocessSource(sourcePath, size)) {
      pre.Save(formedPath, ImageFormat.Png);
    }

    int formEnd = swirlFrames + formFrames;
    int settleEnd = formEnd + settleFrames;
    int aliveEnd = settleEnd + aliveFrames;
    int holdEnd = aliveEnd + holdFrames;
    int total = holdEnd + dissolveFrames;

    using (var src = (Bitmap)Image.FromFile(formedPath))
    using (var formed = new Bitmap(size, size, PixelFormat.Format32bppArgb))
    using (var blink = new Bitmap(size, size, PixelFormat.Format32bppArgb)) {
      using (var g = Graphics.FromImage(formed)) {
        g.Clear(Color.Transparent);
        g.InterpolationMode = InterpolationMode.NearestNeighbor;
        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
        g.DrawImage(src, 0, 0, size, size);
      }
      NormalizeSilhouette(formed);
      CleanStrayPixels(formed);
      KeepMainComponent(formed);
      MakeBlink(formed, blink);

      float cx = (size - 1) * 0.5f;
      float cy = (size - 1) * 0.5f;

      int sMinX = size, sMinY = size, sMaxX = 0, sMaxY = 0;
      long sumX = 0, sumY = 0, countOpaque = 0;
      for (int y = 0; y < size; y++) {
        for (int x = 0; x < size; x++) {
          if (formed.GetPixel(x, y).A < 40) continue;
          if (x < sMinX) sMinX = x;
          if (y < sMinY) sMinY = y;
          if (x > sMaxX) sMaxX = x;
          if (y > sMaxY) sMaxY = y;
          sumX += x; sumY += y; countOpaque++;
        }
      }
      float bodyCx = countOpaque > 0 ? sumX / (float)countOpaque : cx;
      float bodyCy = countOpaque > 0 ? sumY / (float)countOpaque : cy;

      bool[,] isFeather = TagFeathers(formed, bodyCx, bodyCy);
      PointF eye = FindEyeCenter(formed);

      var targets = new List<float[]>(); // x,y,r,g,b,feather(0/1)
      for (int y = 0; y < size; y++) {
        for (int x = 0; x < size; x++) {
          Color c = formed.GetPixel(x, y);
          if (c.A < 40) continue;
          float feather = isFeather[x, y] ? 1f : 0f;
          int weight = feather > 0.5f ? 2 : 3;
          for (int w = 0; w < weight; w++) {
            targets.Add(new float[] { x, y, c.R, c.G, c.B, feather });
          }
        }
      }
      if (targets.Count < 200) throw new Exception("Too few targets: " + targets.Count);

      var rng = new Random(11);
      float[] px = new float[particleCount];
      float[] py = new float[particleCount];
      float[] vx = new float[particleCount];
      float[] vy = new float[particleCount];
      float[] tx = new float[particleCount];
      float[] ty = new float[particleCount];
      byte[] tr = new byte[particleCount];
      byte[] tg = new byte[particleCount];
      byte[] tb = new byte[particleCount];
      float[] birth = new float[particleCount];
      float[] phase = new float[particleCount];
      float[] life = new float[particleCount];
      float[] dir = new float[particleCount];
      float[] featherW = new float[particleCount];
      int[] mode = new int[particleCount];

      for (int i = 0; i < particleCount; i++) {
        float[] t = targets[rng.Next(targets.Count)];
        tx[i] = t[0]; ty[i] = t[1];
        tr[i] = (byte)t[2]; tg[i] = (byte)t[3]; tb[i] = (byte)t[4];
        featherW[i] = t[5];
        birth[i] = (float)Math.Pow(rng.NextDouble(), 0.55);
        phase[i] = (float)(rng.NextDouble() * Math.PI * 2.0);
        life[i] = 0f;
        dir[i] = (i % 2 == 0) ? 1f : -1f;
        if (rng.NextDouble() < 0.15) dir[i] *= -1f;
        mode[i] = i % 5 == 0 ? 2 : (i % 2);
        px[i] = cx;
        py[i] = cy;
        vx[i] = 0; vy[i] = 0;
      }

      for (int f = 0; f < total; f++) {
        using (var frame = new Bitmap(size, size, PixelFormat.Format32bppArgb)) {
          using (var g = Graphics.FromImage(frame)) g.Clear(Color.Transparent);

          bool inHold = f >= aliveEnd && f < holdEnd;
          bool inAlive = f >= settleEnd && f < aliveEnd;
          bool inDissolve = f >= holdEnd;
          bool showFormed = f >= settleEnd && f < holdEnd;

          if (inHold) {
            string path = Path.Combine(frameDir, string.Format("frame_{0:D3}.png", f));
            if (f == aliveEnd) {
              gDraw(frame, formed);
              SavePng(frame, path);
            } else {
              string firstHold = Path.Combine(frameDir, string.Format("frame_{0:D3}.png", aliveEnd));
              File.Copy(firstHold, path, true);
            }
            if ((f % 40) == 0) Console.WriteLine(" frame " + f + "/" + total);
            continue;
          }

          if (f < swirlFrames) {
            SimulateSwirl(f, swirlFrames, size, particleCount, px, py, vx, vy,
              birth, phase, life, dir, tx, ty, cx, cy, rng);
          }
          else if (f < formEnd) {
            SimulateForm(f - swirlFrames, formFrames, particleCount, px, py, tx, ty, dir, cx, cy);
          }
          else if (f < settleEnd) {
            float p = (f - formEnd) / (float)Math.Max(1, settleFrames);
            float s = 0.55f + 0.45f * p;
            for (int i = 0; i < particleCount; i++) {
              px[i] = px[i] * (1f - s) + tx[i] * s;
              py[i] = py[i] * (1f - s) + ty[i] * s;
            }
          }
          else if (inAlive) {
            int af = f - settleEnd;
            for (int i = 0; i < particleCount; i++) {
              float wx = 0, wy = 0;
              if (featherW[i] > 0.5f) {
                float amp = 1.15f + 0.55f * featherW[i];
                wx = (float)Math.Sin(af * 0.38f + phase[i] * 2.1f) * amp;
                wy = (float)Math.Cos(af * 0.31f + phase[i] * 1.7f) * amp * 0.55f;
              }
              px[i] = tx[i] + wx;
              py[i] = ty[i] + wy;
            }
          }
          else if (inDissolve) {
            SimulateDissolve(f - holdEnd, dissolveFrames, size, particleCount,
              px, py, vx, vy, phase, dir, tx, ty, cx, cy, rng);
          }

          // Draw
          if (showFormed && !inAlive) {
            // settle frames: morph from sand to solid
            float reveal = EaseInOut((f - formEnd + 1) / (float)settleFrames);
            DrawParticles(frame, particleCount, px, py, life, tr, tg, tb, size, f, swirlFrames, formFrames, 1f - reveal * 0.85f);
            if (reveal > 0.08f) DrawFormedAlpha(frame, formed, reveal);
          }
          else if (inAlive) {
            bool blinkClosed = IsBlinkClosed(f - settleEnd, aliveFrames);
            DrawAlive(frame, formed, blink, blinkClosed, particleCount, px, py, featherW, size);
          }
          else if (inDissolve) {
            float t = (f - holdEnd) / (float)Math.Max(1, dissolveFrames - 1);
            // stay solid through clump/river, then fade in the last ~35%
            float fadeStart = 0.62f;
            float fade = t < fadeStart ? 1f : 1f - EaseIn((t - fadeStart) / (1f - fadeStart));
            DrawDissolve(frame, particleCount, px, py, size, fade);
          }
          else {
            // swirl / form sand only
            DrawParticles(frame, particleCount, px, py, life, tr, tg, tb, size, f, swirlFrames, formFrames, 1f);
          }

          SavePng(frame, Path.Combine(frameDir, string.Format("frame_{0:D3}.png", f)));
        }
        if ((f % 8) == 0) Console.WriteLine(" frame " + f + "/" + total);
      }
    }
  }

  static void gDraw(Bitmap frame, Bitmap img) {
    using (var g = Graphics.FromImage(frame)) {
      g.Clear(Color.Transparent);
      g.DrawImage(img, 0, 0, img.Width, img.Height);
    }
  }

  static bool IsBlinkClosed(int af, int aliveFrames) {
    // longer, clearer blinks over the eye opening
    if (af >= 10 && af <= 18) return true;
    if (af >= 30 && af <= 36) return true;
    return false;
  }

  static void DrawAlive(Bitmap frame, Bitmap formed, Bitmap blink, bool closed,
                        int n, float[] px, float[] py, float[] feather, int size) {
    using (var g = Graphics.FromImage(frame)) {
      g.Clear(Color.Transparent);
      g.DrawImage(closed ? blink : formed, 0, 0, size, size);
    }
    // wind-displaced feather tips as fine sand grains
    for (int i = 0; i < n; i++) {
      if (feather[i] < 0.5f) continue;
      if ((i % 3) != 0) continue;
      int x = (int)Math.Round(px[i]);
      int y = (int)Math.Round(py[i]);
      if ((uint)x >= (uint)size || (uint)y >= (uint)size) continue;
      frame.SetPixel(x, y, Color.FromArgb(255, 0, 0, 0));
    }
  }

  static void DrawDissolve(Bitmap frame, int n, float[] px, float[] py, int size, float fade) {
    using (var g = Graphics.FromImage(frame)) g.Clear(Color.Transparent);
    for (int i = 0; i < n; i++) {
      if (fade < 0.04f) continue;
      int x = (int)Math.Round(px[i]);
      int y = (int)Math.Round(py[i]);
      if ((uint)x >= (uint)size || (uint)y >= (uint)size) continue;
      int a = (int)(255 * Math.Min(1f, fade));
      if (a < 8) continue;
      frame.SetPixel(x, y, Color.FromArgb(a, 0, 0, 0));
    }
  }

  static void DrawFormedAlpha(Bitmap frame, Bitmap formed, float alpha) {
    using (var g = Graphics.FromImage(frame))
    using (var ia = new ImageAttributes()) {
      var cm = new ColorMatrix();
      cm.Matrix33 = alpha;
      ia.SetColorMatrix(cm);
      var rect = new Rectangle(0, 0, formed.Width, formed.Height);
      g.DrawImage(formed, rect, 0, 0, formed.Width, formed.Height, GraphicsUnit.Pixel, ia);
    }
  }

  static void DrawParticles(
    Bitmap frame, int n, float[] px, float[] py, float[] life,
    byte[] tr, byte[] tg, byte[] tb, int size, int f, int swirlFrames, int formFrames, float alphaScale
  ) {
    float colorMix = 0f;
    if (f >= swirlFrames) {
      colorMix = Math.Min(1f, (f - swirlFrames) / (float)formFrames);
      colorMix = EaseInOut(colorMix);
    }
    for (int i = 0; i < n; i++) {
      if (f < swirlFrames && life[i] < 0.01f) continue;
      int x = (int)Math.Round(px[i]);
      int y = (int)Math.Round(py[i]);
      if ((uint)x >= (uint)size || (uint)y >= (uint)size) continue;
      int r = (int)((1f - colorMix) * 6 + colorMix * tr[i]);
      int g = (int)((1f - colorMix) * 6 + colorMix * tg[i]);
      int b = (int)((1f - colorMix) * 6 + colorMix * tb[i]);
      int a = (int)(255 * alphaScale);
      if (a < 10) continue;
      frame.SetPixel(x, y, Color.FromArgb(a, r, g, b));
    }
  }

  static void SimulateDissolve(
    int df, int dissolveFrames, int size, int particleCount,
    float[] px, float[] py, float[] vx, float[] vy,
    float[] phase, float[] dir, float[] birdX, float[] birdY,
    float cx, float cy, Random rng
  ) {
    float u = df / (float)Math.Max(1, dissolveFrames - 1);
    if (df == 0) {
      for (int i = 0; i < particleCount; i++) {
        px[i] = birdX[i];
        py[i] = birdY[i];
        float a = phase[i];
        float kick = 0.7f + (float)(rng.NextDouble() * 1.4);
        vx[i] = (float)(Math.Cos(a) * kick * dir[i] + (rng.NextDouble() - 0.5) * 0.9);
        vy[i] = (float)(Math.Sin(a) * kick + (rng.NextDouble() - 0.5) * 0.9);
      }
    }

    // burst → clump → river (weights overlap for smooth transitions)
    float burstW = Math.Max(0f, 1f - u / 0.10f);
    float clumpW = 0f;
    if (u > 0.06f && u < 0.42f) {
      float local = (u - 0.06f) / 0.36f;
      clumpW = (float)Math.Sin(local * Math.PI); // rise and fall
    }
    float riverW = 0f;
    if (u > 0.18f) riverW = EaseOut(Math.Min(1f, (u - 0.18f) / 0.22f));

    // a few meandering stream cores the sand clumps around
    float t = df * 0.085f;
    float[] coreX = new float[5];
    float[] coreY = new float[5];
    float[] coreTx = new float[5];
    float[] coreTy = new float[5];
    for (int c = 0; c < 5; c++) {
      float ct = t + c * 1.15f;
      coreX[c] = cx
        + (float)Math.Sin(ct * 0.62f + c * 0.7f) * 26f
        + (float)Math.Cos(ct * 1.15f + c) * 10f;
      coreY[c] = cy
        + (float)Math.Cos(ct * 0.48f + c * 0.9f) * 20f
        + (float)Math.Sin(ct * 0.95f + c * 0.4f) * 9f;
      // tangent of the path = river current
      coreTx[c] = (float)Math.Cos(ct * 0.62f + c * 0.7f) * 26f * 0.62f
                - (float)Math.Sin(ct * 1.15f + c) * 10f * 1.15f;
      coreTy[c] = -(float)Math.Sin(ct * 0.48f + c * 0.9f) * 20f * 0.48f
                + (float)Math.Cos(ct * 0.95f + c * 0.4f) * 9f * 0.95f;
      float tl = (float)Math.Sqrt(coreTx[c] * coreTx[c] + coreTy[c] * coreTy[c]) + 0.001f;
      coreTx[c] /= tl;
      coreTy[c] /= tl;
    }

    for (int i = 0; i < particleCount; i++) {
      int c = i % 5;
      float ox = (float)Math.Cos(phase[i] * 2.1f + c) * (2.2f + (i % 6) * 0.55f);
      float oy = (float)Math.Sin(phase[i] * 1.7f + c * 0.8f) * (1.8f + (i % 5) * 0.5f);
      // stretch clump along the river tangent so it reads as a stream, not a blob
      float stretch = 2.2f + 3.5f * riverW;
      float tx = coreX[c] + ox * (1.1f - 0.35f * riverW) + coreTx[c] * ((i % 9) - 4) * 0.35f * stretch;
      float ty = coreY[c] + oy * (1.1f - 0.35f * riverW) + coreTy[c] * ((i % 9) - 4) * 0.35f * stretch;

      float fx = 0f, fy = 0f;

      if (burstW > 0.01f) {
        // residual outward scatter dies off quickly
        fx += vx[i] * 0.08f * burstW;
        fy += vy[i] * 0.08f * burstW;
      }

      if (clumpW > 0.01f) {
        float pull = 0.055f + 0.09f * clumpW;
        fx += (tx - px[i]) * pull;
        fy += (ty - py[i]) * pull;
      }

      if (riverW > 0.01f) {
        // ride the current
        float speed = 1.55f + 0.55f * (float)Math.Sin(phase[i] + df * 0.12f);
        fx += coreTx[c] * speed * riverW;
        fy += coreTy[c] * speed * riverW;
        // soft keep-in-stream
        fx += (tx - px[i]) * 0.028f * riverW;
        fy += (ty - py[i]) * 0.028f * riverW;
        // fluid curl / eddy noise
        float n1 = (float)Math.Sin(px[i] * 0.18f + py[i] * 0.14f + df * 0.38f + phase[i]);
        float n2 = (float)Math.Cos(px[i] * 0.12f - py[i] * 0.2f + df * 0.33f + dir[i]);
        fx += (-n2 * 0.55f + n1 * 0.2f) * riverW;
        fy += ( n1 * 0.55f + n2 * 0.2f) * riverW;
      }

      float damp = 0.82f - 0.06f * riverW + 0.08f * burstW;
      vx[i] = vx[i] * damp + fx;
      vy[i] = vy[i] * damp + fy;
      float sp = (float)Math.Sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
      float maxSp = 2.2f + 1.4f * riverW;
      if (sp > maxSp) { vx[i] = vx[i] / sp * maxSp; vy[i] = vy[i] / sp * maxSp; }

      px[i] += vx[i];
      py[i] += vy[i];

      if (px[i] < 2) { px[i] = 2; vx[i] = Math.Abs(vx[i]) * 0.35f; }
      if (py[i] < 2) { py[i] = 2; vy[i] = Math.Abs(vy[i]) * 0.35f; }
      if (px[i] > size - 3) { px[i] = size - 3; vx[i] = -Math.Abs(vx[i]) * 0.35f; }
      if (py[i] > size - 3) { py[i] = size - 3; vy[i] = -Math.Abs(vy[i]) * 0.35f; }
    }
  }

  static void SimulateSwirl(
    int f, int swirlFrames, int size, int particleCount,
    float[] px, float[] py, float[] vx, float[] vy,
    float[] birth, float[] phase, float[] life, float[] dir,
    float[] birdX, float[] birdY, float cx, float cy, Random rng
  ) {
    float u = f / (float)Math.Max(1, swirlFrames - 1);

    // emerge → clump → river → scatter (mirrors the end dissolve, in reverse order)
    float clumpW = 0f;
    if (u > 0.08f && u < 0.48f) {
      float local = (u - 0.08f) / 0.40f;
      clumpW = (float)Math.Sin(local * Math.PI);
    }
    float riverW = 0f;
    if (u > 0.18f && u < 0.88f) {
      float local = (u - 0.18f) / 0.70f;
      riverW = (float)Math.Sin(Math.Min(1f, local) * Math.PI * 0.92f);
      riverW = Math.Max(0f, riverW);
    }
    float scatterW = 0f;
    if (u > 0.62f) scatterW = EaseIn((u - 0.62f) / 0.38f);

    // same meandering stream cores as the dissolve, time-offset so motion feels related
    float t = f * 0.085f + 2.4f;
    float[] coreX = new float[5];
    float[] coreY = new float[5];
    float[] coreTx = new float[5];
    float[] coreTy = new float[5];
    for (int c = 0; c < 5; c++) {
      float ct = t + c * 1.15f;
      coreX[c] = cx
        + (float)Math.Sin(ct * 0.62f + c * 0.7f) * 26f
        + (float)Math.Cos(ct * 1.15f + c) * 10f;
      coreY[c] = cy
        + (float)Math.Cos(ct * 0.48f + c * 0.9f) * 20f
        + (float)Math.Sin(ct * 0.95f + c * 0.4f) * 9f;
      coreTx[c] = (float)Math.Cos(ct * 0.62f + c * 0.7f) * 26f * 0.62f
                - (float)Math.Sin(ct * 1.15f + c) * 10f * 1.15f;
      coreTy[c] = -(float)Math.Sin(ct * 0.48f + c * 0.9f) * 20f * 0.48f
                + (float)Math.Cos(ct * 0.95f + c * 0.4f) * 9f * 0.95f;
      float tl = (float)Math.Sqrt(coreTx[c] * coreTx[c] + coreTy[c] * coreTy[c]) + 0.001f;
      coreTx[c] /= tl;
      coreTy[c] /= tl;
    }

    for (int i = 0; i < particleCount; i++) {
      // staggered emergence from the center
      if (u < birth[i] * 0.88f) {
        px[i] = cx + (float)(Math.Sin(phase[i] + f * 0.4f) * 0.35);
        py[i] = cy + (float)(Math.Cos(phase[i] + f * 0.4f) * 0.35);
        life[i] = 0;
        vx[i] = 0; vy[i] = 0;
        continue;
      }
      if (life[i] < 0.01f) {
        int c0 = i % 5;
        float kick = 0.55f + (float)(rng.NextDouble() * 0.95);
        // birth velocity aims into the assigned stream, not a circle
        vx[i] = coreTx[c0] * kick * 1.6f + (float)(rng.NextDouble() - 0.5) * 0.7f;
        vy[i] = coreTy[c0] * kick * 1.6f + (float)(rng.NextDouble() - 0.5) * 0.7f;
        vx[i] += (coreX[c0] - cx) * 0.04f;
        vy[i] += (coreY[c0] - cy) * 0.04f;
        life[i] = 0.02f;
      }
      life[i] += 1f / swirlFrames;

      int c = i % 5;
      float ox = (float)Math.Cos(phase[i] * 2.1f + c) * (2.2f + (i % 6) * 0.55f);
      float oy = (float)Math.Sin(phase[i] * 1.7f + c * 0.8f) * (1.8f + (i % 5) * 0.5f);
      float stretch = 2.2f + 3.5f * riverW;
      float aimX = coreX[c] + ox * (1.1f - 0.35f * riverW) + coreTx[c] * ((i % 9) - 4) * 0.35f * stretch;
      float aimY = coreY[c] + oy * (1.1f - 0.35f * riverW) + coreTy[c] * ((i % 9) - 4) * 0.35f * stretch;

      float fx = 0f, fy = 0f;

      if (u < 0.22f) {
        float emerge = 1f - u / 0.22f;
        fx += (aimX - px[i]) * 0.035f * emerge;
        fy += (aimY - py[i]) * 0.035f * emerge;
      }

      if (clumpW > 0.01f) {
        float pull = 0.055f + 0.09f * clumpW;
        fx += (aimX - px[i]) * pull;
        fy += (aimY - py[i]) * pull;
      }

      if (riverW > 0.01f) {
        float speed = 1.55f + 0.55f * (float)Math.Sin(phase[i] + f * 0.12f);
        fx += coreTx[c] * speed * riverW;
        fy += coreTy[c] * speed * riverW;
        fx += (aimX - px[i]) * 0.028f * riverW;
        fy += (aimY - py[i]) * 0.028f * riverW;
        float n1 = (float)Math.Sin(px[i] * 0.18f + py[i] * 0.14f + f * 0.38f + phase[i]);
        float n2 = (float)Math.Cos(px[i] * 0.12f - py[i] * 0.2f + f * 0.33f + dir[i]);
        fx += (-n2 * 0.55f + n1 * 0.2f) * riverW;
        fy += ( n1 * 0.55f + n2 * 0.2f) * riverW;
      }

      if (scatterW > 0.01f) {
        // loosen from streams and drift toward bird silhouette targets
        float n1 = (float)Math.Sin(phase[i] * 3.1f + f * 0.45f);
        float n2 = (float)Math.Cos(phase[i] * 2.4f - f * 0.38f);
        fx += n1 * 0.7f * scatterW;
        fy += n2 * 0.7f * scatterW;
        fx += (birdX[i] - px[i]) * (0.02f + 0.10f * scatterW);
        fy += (birdY[i] - py[i]) * (0.02f + 0.10f * scatterW);
      }

      float damp = 0.82f - 0.06f * riverW + 0.04f * scatterW;
      vx[i] = vx[i] * damp + fx;
      vy[i] = vy[i] * damp + fy;
      float sp = (float)Math.Sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
      float maxSp = 2.2f + 1.4f * riverW + 0.6f * scatterW;
      if (sp > maxSp) { vx[i] = vx[i] / sp * maxSp; vy[i] = vy[i] / sp * maxSp; }

      px[i] += vx[i];
      py[i] += vy[i];

      if (px[i] < 2) { px[i] = 2; vx[i] = Math.Abs(vx[i]) * 0.35f; }
      if (py[i] < 2) { py[i] = 2; vy[i] = Math.Abs(vy[i]) * 0.35f; }
      if (px[i] > size - 3) { px[i] = size - 3; vx[i] = -Math.Abs(vx[i]) * 0.35f; }
      if (py[i] > size - 3) { py[i] = size - 3; vy[i] = -Math.Abs(vy[i]) * 0.35f; }
    }
  }

  static void SimulateForm(
    int fi, int formFrames, int particleCount,
    float[] px, float[] py, float[] tx, float[] ty, float[] dir, float cx, float cy
  ) {
    float u = fi / (float)formFrames;
    float e = EaseInOut(u);
    for (int i = 0; i < particleCount; i++) {
      float delay = ((i % 137) / 137f) * 0.28f;
      float local = (e - delay) / (1f - delay + 1e-5f);
      if (local < 0) local = 0;
      if (local > 1) local = 1;
      local = EaseInOut(local);

      // light residual fluid drift while gathering into the bird (no circular swirl)
      float fluid = (1f - local) * 0.08f;
      float n1 = (float)Math.Sin(px[i] * 0.16f + py[i] * 0.12f + fi * 0.3f + dir[i]);
      float n2 = (float)Math.Cos(px[i] * 0.11f - py[i] * 0.18f + fi * 0.28f);
      px[i] += (-n2 * 0.45f) * fluid;
      py[i] += ( n1 * 0.45f) * fluid;

      float pull = 0.12f + 0.82f * local;
      float tdx = tx[i] - px[i], tdy = ty[i] - py[i];
      float lag = (float)Math.Sqrt(tdx * tdx + tdy * tdy);
      if (lag > 16f) pull = Math.Min(1f, pull + Math.Min(0.4f, lag / 65f));
      px[i] = px[i] * (1f - pull) + tx[i] * pull;
      py[i] = py[i] * (1f - pull) + ty[i] * pull;
    }
  }

  static bool[,] TagFeathers(Bitmap bmp, float bodyCx, float bodyCy) {
    int w = bmp.Width, h = bmp.Height;
    var feather = new bool[w, h];
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        if (bmp.GetPixel(x, y).A < 200) continue;
        int neighbors = 0;
        for (int dy = -1; dy <= 1; dy++) {
          for (int dx = -1; dx <= 1; dx++) {
            if (dx == 0 && dy == 0) continue;
            int nx = x + dx, ny = y + dy;
            if ((uint)nx >= (uint)w || (uint)ny >= (uint)h) continue;
            if (bmp.GetPixel(nx, ny).A > 200) neighbors++;
          }
        }
        bool edge = neighbors <= 5;
        // crest (top), trailing feathers (right of center for left-facing bird), neck fringe (bottom)
        bool crest = y < bodyCy - 2;
        bool trail = x > bodyCx + 4;
        bool neck = y > bodyCy + 8 && x > bodyCx - 18;
        // never treat the left-facing beak tip as wind-feather (keeps tip stable / unclipped)
        bool beakZone = x < bodyCx - 10 && y > bodyCy - 22 && y < bodyCy + 28;
        if (edge && !beakZone && (crest || trail || neck)) feather[x, y] = true;
      }
    }
    return feather;
  }

  static Bitmap PreprocessSource(string sourcePath, int size) {
    using (var src = (Bitmap)Image.FromFile(sourcePath)) {
      int minX = src.Width, minY = src.Height, maxX = 0, maxY = 0;
      for (int y = 0; y < src.Height; y++) {
        for (int x = 0; x < src.Width; x++) {
          if (IsInk(src.GetPixel(x, y))) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) throw new Exception("No dark pixels in source");

      // pad the source crop so thin beak tips / feather points aren't lost at the bbox edge
      int padSrc = 4;
      minX = Math.Max(0, minX - padSrc);
      minY = Math.Max(0, minY - padSrc);
      maxX = Math.Min(src.Width - 1, maxX + padSrc);
      maxY = Math.Min(src.Height - 1, maxY + padSrc);

      float bw = maxX - minX + 1f;
      float bh = maxY - minY + 1f;
      // generous canvas margin so the full bird (especially the hooked beak) stays inside the frame
      float margin = 28f;
      float scale = (size - margin * 2f) / Math.Max(bw, bh);
      float drawW = bw * scale;
      float drawH = bh * scale;
      // bias slightly right so the left-facing beak tip has extra room
      float offX = (size - drawW) * 0.5f + 4f;
      float offY = (size - drawH) * 0.5f;
      if (offX + drawW > size - 4f) offX = size - 4f - drawW;
      if (offX < 4f) offX = 4f;

      var formed = new Bitmap(size, size, PixelFormat.Format32bppArgb);
      using (var g = Graphics.FromImage(formed)) {
        g.Clear(Color.Transparent);
        g.InterpolationMode = InterpolationMode.NearestNeighbor;
        g.PixelOffsetMode = PixelOffsetMode.Half;
        g.DrawImage(src,
          new RectangleF(offX, offY, drawW, drawH),
          new RectangleF(minX, minY, bw, bh),
          GraphicsUnit.Pixel);
      }
      NormalizeSilhouette(formed);
      CleanStrayPixels(formed);
      KeepMainComponent(formed);
      return formed;
    }
  }

  static bool IsInk(Color c) {
    // include mid-gray anti-alias so thin beak tips survive thresholding
    return c.A > 8 && (c.R + c.G + c.B) < 560;
  }

  static bool IsDark(Color c) {
    return IsInk(c);
  }

  static void NormalizeSilhouette(Bitmap bmp) {
    int w = bmp.Width, h = bmp.Height;
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        Color c = bmp.GetPixel(x, y);
        if (!IsInk(c)) {
          bmp.SetPixel(x, y, Color.FromArgb(0, 0, 0, 0));
        } else {
          bmp.SetPixel(x, y, Color.FromArgb(255, 0, 0, 0));
        }
      }
    }
  }

  static void CleanStrayPixels(Bitmap bmp) {
    int w = bmp.Width, h = bmp.Height;
    var remove = new bool[w * h];
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        Color c = bmp.GetPixel(x, y);
        if (c.A < 200) continue;
        int neighbors = 0;
        for (int dy = -1; dy <= 1; dy++) {
          for (int dx = -1; dx <= 1; dx++) {
            if (dx == 0 && dy == 0) continue;
            int nx = x + dx, ny = y + dy;
            if ((uint)nx >= (uint)w || (uint)ny >= (uint)h) continue;
            if (bmp.GetPixel(nx, ny).A > 200) neighbors++;
          }
        }
        if (neighbors == 0) remove[x + y * w] = true;
      }
    }
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        if (remove[x + y * w]) bmp.SetPixel(x, y, Color.FromArgb(0, 0, 0, 0));
      }
    }
  }

  static void KeepMainComponent(Bitmap bmp) {
    int w = bmp.Width, h = bmp.Height;
    var labels = new int[w * h];
    int bestLabel = 0, bestCount = 0, current = 0;
    var q = new Queue<int>();
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        int idx = x + y * w;
        if (bmp.GetPixel(x, y).A < 200 || labels[idx] != 0) continue;
        current++;
        int count = 0;
        q.Enqueue(idx);
        labels[idx] = current;
        while (q.Count > 0) {
          int cur = q.Dequeue();
          count++;
          int cx = cur % w, cy = cur / w;
          TryLabel(bmp, labels, q, w, h, cx + 1, cy, current);
          TryLabel(bmp, labels, q, w, h, cx - 1, cy, current);
          TryLabel(bmp, labels, q, w, h, cx, cy + 1, current);
          TryLabel(bmp, labels, q, w, h, cx, cy - 1, current);
        }
        if (count > bestCount) { bestCount = count; bestLabel = current; }
      }
    }
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        int idx = x + y * w;
        if (bmp.GetPixel(x, y).A > 200 && labels[idx] != bestLabel) {
          bmp.SetPixel(x, y, Color.FromArgb(0, 0, 0, 0));
        }
      }
    }
  }

  static void TryLabel(Bitmap bmp, int[] labels, Queue<int> q, int w, int h, int x, int y, int label) {
    if ((uint)x >= (uint)w || (uint)y >= (uint)h) return;
    int idx = x + y * w;
    if (bmp.GetPixel(x, y).A < 200 || labels[idx] != 0) return;
    labels[idx] = label;
    q.Enqueue(idx);
  }

  static void MakeBlink(Bitmap open, Bitmap blink) {
    using (var g = Graphics.FromImage(blink)) {
      g.Clear(Color.Transparent);
      g.DrawImage(open, 0, 0, open.Width, open.Height);
    }
    Rectangle eye = FindEyeOpening(open);
    if (eye.Width <= 0 || eye.Height <= 0) {
      PointF fallback = FindEyeCenter(open);
      eye = new Rectangle((int)fallback.X - 1, (int)fallback.Y - 2, 3, 5);
    }
    // Cover the white eye slit with a tiny pad so no leftover white pixels remain
    int padX = 2, padY = 2;
    int x0 = Math.Max(0, eye.X - padX);
    int y0 = Math.Max(0, eye.Y - padY);
    int x1 = Math.Min(open.Width - 1, eye.Right - 1 + padX);
    int y1 = Math.Min(open.Height - 1, eye.Bottom - 1 + padY);
    for (int y = y0; y <= y1; y++) {
      for (int x = x0; x <= x1; x++) {
        // fill any remaining white/transparent speck in the eye neighborhood
        if (open.GetPixel(x, y).A < 80) {
          blink.SetPixel(x, y, Color.FromArgb(255, 0, 0, 0));
        }
      }
    }
    // also cover immediate transparent neighbors of the seed slit (catches 1px outliers)
    for (int y = eye.Y - 1; y <= eye.Bottom; y++) {
      for (int x = eye.X - 1; x <= eye.Right; x++) {
        if ((uint)x >= (uint)open.Width || (uint)y >= (uint)open.Height) continue;
        if (open.GetPixel(x, y).A < 80) {
          blink.SetPixel(x, y, Color.FromArgb(255, 0, 0, 0));
        }
      }
    }
  }

  static Rectangle FindEyeOpening(Bitmap open) {
    int w = open.Width, h = open.Height;
    int minX = w, minY = h, maxX = 0, maxY = 0;
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        if (open.GetPixel(x, y).A < 200) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    float bw = maxX - minX + 1f;
    float bh = maxY - minY + 1f;
    int x0 = (int)(minX + bw * 0.22f);
    int x1 = (int)(minX + bw * 0.52f);
    int y0 = (int)(minY + bh * 0.14f);
    int y1 = (int)(minY + bh * 0.40f);

    // Eye in this logo is a thin vertical slit: transparent with ink on both sides
    var slits = new List<Point>();
    for (int y = y0; y <= y1; y++) {
      for (int x = x0; x <= x1; x++) {
        if (open.GetPixel(x, y).A >= 40) continue;
        bool leftInk = x > 0 && open.GetPixel(x - 1, y).A > 200;
        bool rightInk = x < w - 1 && open.GetPixel(x + 1, y).A > 200;
        bool upInk = y > 0 && open.GetPixel(x, y - 1).A > 200;
        bool downInk = y < h - 1 && open.GetPixel(x, y + 1).A > 200;
        int side = (leftInk ? 1 : 0) + (rightInk ? 1 : 0);
        int vert = (upInk ? 1 : 0) + (downInk ? 1 : 0);
        if (side >= 2 || (side >= 1 && vert >= 1 && CountInkSurround(open, x, y, 2) >= 15)) {
          slits.Add(new Point(x, y));
        }
      }
    }

    if (slits.Count == 0) {
      // fallback: densest transparent pocket with strong ink surround
      int bestX = (int)(minX + bw * 0.38f);
      int bestY = (int)(minY + bh * 0.28f);
      int bestS = -1;
      for (int y = y0; y <= y1; y++) {
        for (int x = x0; x <= x1; x++) {
          if (open.GetPixel(x, y).A >= 40) continue;
          int s = CountInkSurround(open, x, y, 3);
          if (s > bestS) { bestS = s; bestX = x; bestY = y; }
        }
      }
      return new Rectangle(bestX - 1, bestY - 2, 3, 5);
    }

    // Prefer the slit cluster nearest the ideal eye position
    float idealX = minX + bw * 0.40f;
    float idealY = minY + bh * 0.26f;
    int seed = 0;
    float bestDist = float.MaxValue;
    for (int i = 0; i < slits.Count; i++) {
      float d = Math.Abs(slits[i].X - idealX) + Math.Abs(slits[i].Y - idealY);
      if (d < bestDist) { bestDist = d; seed = i; }
    }

    // Grow a tight cluster around the seed only
    int rx0 = slits[seed].X, ry0 = slits[seed].Y, rx1 = rx0, ry1 = ry0;
    foreach (var p in slits) {
      if (Math.Abs(p.X - slits[seed].X) <= 2 && Math.Abs(p.Y - slits[seed].Y) <= 4) {
        if (p.X < rx0) rx0 = p.X;
        if (p.Y < ry0) ry0 = p.Y;
        if (p.X > rx1) rx1 = p.X;
        if (p.Y > ry1) ry1 = p.Y;
      }
    }
    return new Rectangle(rx0, ry0, Math.Max(1, rx1 - rx0 + 1), Math.Max(1, ry1 - ry0 + 1));
  }

  static void TryQueueHole(Bitmap bmp, bool[] visited, Queue<int> q, int w, int h, int x, int y) {
    // kept for compatibility; unused by slit-based finder
    if ((uint)x >= (uint)w || (uint)y >= (uint)h) return;
    int idx = x + y * w;
    if (visited[idx]) return;
    if (bmp.GetPixel(x, y).A >= 40) return;
    visited[idx] = true;
    q.Enqueue(idx);
  }

  static int CountInkSurround(Bitmap bmp, int x, int y, int r) {
    int w = bmp.Width, h = bmp.Height, n = 0;
    for (int dy = -r; dy <= r; dy++) {
      for (int dx = -r; dx <= r; dx++) {
        int nx = x + dx, ny = y + dy;
        if ((uint)nx >= (uint)w || (uint)ny >= (uint)h) continue;
        if (bmp.GetPixel(nx, ny).A > 200) n++;
      }
    }
    return n;
  }

  static PointF FindEyeCenter(Bitmap open) {
    Rectangle eye = FindEyeOpening(open);
    if (eye.Width > 0) {
      return new PointF(eye.X + eye.Width * 0.5f, eye.Y + eye.Height * 0.5f);
    }
    int w = open.Width, h = open.Height;
    int minX = w, minY = h, maxX = 0, maxY = 0;
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        if (open.GetPixel(x, y).A < 200) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    return new PointF(minX + (maxX - minX) * 0.38f, minY + (maxY - minY) * 0.28f);
  }

  static void SavePng(Bitmap bmp, string path) {
    bmp.Save(path, ImageFormat.Png);
  }

  static float EaseInOut(float t) {
    if (t < 0.5f) return 2f * t * t;
    return 1f - (float)Math.Pow(-2f * t + 2f, 2) / 2f;
  }

  static float EaseOut(float t) {
    return 1f - (1f - t) * (1f - t);
  }

  static float EaseIn(float t) {
    return t * t;
  }
}
"@

Write-Host "Rendering $totalFrames frames (emerge -> form -> alive -> hold -> dissolve)..."
Invoke-Expression "[$typeName]::Render(`$sourcePath, `$formedPath, `$frameDir, `$size, `$particleCount, `$swirlFrames, `$formFrames, `$settleFrames, `$aliveFrames, `$holdFrames, `$dissolveFrames)"

Write-Host "Encoding transparent GIF..."
$palette = Join-Path $frameDir "palette.png"
$inputPattern = Join-Path $frameDir "frame_%03d.png"

& $ffmpeg -y -framerate $fps -i $inputPattern `
  -vf "palettegen=max_colors=96:reserve_transparent=1:stats_mode=diff" `
  $palette
if ($LASTEXITCODE -ne 0) { throw "palettegen failed" }

& $ffmpeg -y -framerate $fps -i $inputPattern -i $palette `
  -lavfi "paletteuse=alpha_threshold=64:dither=bayer:bayer_scale=2" `
  -final_delay $holdCentiseconds `
  $outGif
if ($LASTEXITCODE -ne 0) { throw "paletteuse failed" }

$gifInfo = Get-Item $outGif
Write-Host ("Wrote {0} ({1} KB)" -f $gifInfo.FullName, [Math]::Round($gifInfo.Length / 1KB, 1))
