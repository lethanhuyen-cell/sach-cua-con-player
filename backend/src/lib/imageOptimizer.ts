import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';

export const WEB_MAX_DIMENSION_PX = 1600;
export const WEB_SIZE_THRESHOLD_BYTES = 550 * 1024; // 550 KB
export const WEB_JPEG_QUALITY = '84';

export interface OptimizedImageResult {
  buffer: Buffer;
  ext: string;
  mimeType: string;
  wasOptimized: boolean;
}

/**
 * Tối ưu hóa ảnh đầu vào cho Web tại Cửa Kiểm Soát Thư viện:
 * - Chấp nhận ảnh chất lượng in ấn (PNG/JPEG lớn lên tới 25MB) từ các xưởng sản xuất
 *   hoặc từ trang /admin mà không làm thay đổi tệp gốc của xưởng.
 * - Thu gọn chiều lớn nhất <= 1600px (tương đương <= 1200x1600 tỷ lệ 3:4) và nén JPEG quality 84
 *   khi tệp là PNG/WebP hoặc vượt ngưỡng 550 KB.
 * - Trên môi trường serverless không có `sips`, trả về nguyên buffer an toàn.
 */
export function optimizeImageBufferForWeb(
  inputBuffer: Buffer,
  originalExt: string,
  originalMimeType: string
): OptimizedImageResult {
  const cleanExt = (originalExt || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const isJpeg = cleanExt === 'jpg' || cleanExt === 'jpeg';

  const sipsPath = '/usr/bin/sips';
  if (!fs.existsSync(sipsPath)) {
    return {
      buffer: inputBuffer,
      ext: cleanExt || 'jpg',
      mimeType: originalMimeType || 'image/jpeg',
      wasOptimized: false
    };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'doimo-img-'));
  const inFile = path.join(tmpDir, `in.${cleanExt || 'jpg'}`);
  const outFile = path.join(tmpDir, 'out.jpg');

  try {
    fs.writeFileSync(inFile, inputBuffer);

    let maxDim = 0;
    try {
      const probeOut = execFileSync(
        sipsPath,
        ['-g', 'pixelWidth', '-g', 'pixelHeight', inFile],
        { encoding: 'utf8', timeout: 10000 }
      );
      let w = 0;
      let h = 0;
      for (const line of probeOut.split('\n')) {
        if (line.includes('pixelWidth:')) {
          w = parseInt(line.split(':').pop()?.trim() || '0', 10) || 0;
        } else if (line.includes('pixelHeight:')) {
          h = parseInt(line.split(':').pop()?.trim() || '0', 10) || 0;
        }
      }
      maxDim = Math.max(w, h);
    } catch {
      maxDim = 0;
    }

    if (
      isJpeg &&
      inputBuffer.byteLength <= WEB_SIZE_THRESHOLD_BYTES &&
      (maxDim === 0 || maxDim <= WEB_MAX_DIMENSION_PX)
    ) {
      return {
        buffer: inputBuffer,
        ext: 'jpg',
        mimeType: 'image/jpeg',
        wasOptimized: false
      };
    }

    const args: string[] = [];
    if (maxDim > WEB_MAX_DIMENSION_PX) {
      args.push('-Z', String(WEB_MAX_DIMENSION_PX));
    }
    args.push('-s', 'format', 'jpeg', '-s', 'formatOptions', WEB_JPEG_QUALITY, inFile, '--out', outFile);

    execFileSync(sipsPath, args, { stdio: 'ignore', timeout: 20000 });

    if (fs.existsSync(outFile)) {
      const outBuf = fs.readFileSync(outFile);
      if (outBuf.byteLength > 0) {
        if (isJpeg && maxDim <= WEB_MAX_DIMENSION_PX && outBuf.byteLength >= inputBuffer.byteLength) {
          return {
            buffer: inputBuffer,
            ext: 'jpg',
            mimeType: 'image/jpeg',
            wasOptimized: false
          };
        }
        return {
          buffer: outBuf,
          ext: 'jpg',
          mimeType: 'image/jpeg',
          wasOptimized: true
        };
      }
    }
  } catch {
    // Fallback to raw buffer if sips fails
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  }

  return {
    buffer: inputBuffer,
    ext: cleanExt || 'jpg',
    mimeType: originalMimeType || 'image/jpeg',
    wasOptimized: false
  };
}
