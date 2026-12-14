# WebP（劣化あり）を YUV の まま 読む・書く（第4.286版）：python3 から libwebp を 直接 呼ぶ（ctypes）
#   ふつうに 読んで 書き直す（RGB → YUV）と、色（U・V：2×2 で 1つ）が 書き直す たびに ぼやける（PSNR 30〜40dB・法線の 絵で とくに 大きい）。
#   ここでは もとの Y・U・V を そのまま 使い、かえた 点（と その 2×2）だけ RGB から 作り直して 書く → かえて いない 所は ほとんど そのまま（量子化の ずれ だけ）
#   read(path) → (Y, U, V)（uint8）・write(path, Y, U, V, q, method=6)・patch(path_in, rgb_old, rgb_new, path_out, q)
import ctypes as C, ctypes.util, glob, os
import numpy as np


def _lib():
    for p in sorted(glob.glob('/usr/local/lib/python3*/*-packages/pillow.libs/libwebp-*.so*')) + ['/usr/lib/x86_64-linux-gnu/libwebp.so.7', ctypes.util.find_library('webp') or '']:
        if p and os.path.exists(p):
            try:
                return C.CDLL(p)
            except OSError:
                pass
    raise OSError('libwebp が 見つからない')


L = _lib()
ABI = 0x020f
P8 = C.POINTER(C.c_uint8)


class Config(C.Structure):
    _fields_ = [(n, C.c_float if n in ('quality', 'target_PSNR') else C.c_int) for n in (
        'lossless', 'quality', 'method', 'image_hint', 'target_size', 'target_PSNR', 'segments', 'sns_strength', 'filter_strength', 'filter_sharpness',
        'filter_type', 'autofilter', 'alpha_compression', 'alpha_filtering', 'alpha_quality', 'pass_', 'show_compressed', 'preprocessing', 'partitions',
        'partition_limit', 'emulate_jpeg_size', 'thread_level', 'low_memory', 'near_lossless', 'exact', 'use_delta_palette', 'use_sharp_yuv', 'qmin', 'qmax')] + [('pad_', C.c_int * 8)]


WRITER = C.CFUNCTYPE(C.c_int, P8, C.c_size_t, C.c_void_p)


class Picture(C.Structure):
    _fields_ = [('use_argb', C.c_int), ('colorspace', C.c_int), ('width', C.c_int), ('height', C.c_int), ('y', P8), ('u', P8), ('v', P8),
                ('y_stride', C.c_int), ('uv_stride', C.c_int), ('a', P8), ('a_stride', C.c_int), ('pad1', C.c_uint32 * 2),
                ('argb', C.POINTER(C.c_uint32)), ('argb_stride', C.c_int), ('pad2', C.c_uint32 * 3),
                ('writer', C.c_void_p), ('custom_ptr', C.c_void_p), ('extra_info_type', C.c_int), ('extra_info', P8), ('stats', C.c_void_p),
                ('error_code', C.c_int), ('progress_hook', C.c_void_p), ('user_data', C.c_void_p), ('pad3', C.c_uint32 * 3),
                ('pad4', P8), ('pad5', P8), ('pad6', C.c_uint32 * 8), ('memory_', C.c_void_p), ('memory_argb_', C.c_void_p), ('pad7', C.c_void_p * 2)]


class MemWriter(C.Structure):
    _fields_ = [('mem', P8), ('size', C.c_size_t), ('max_size', C.c_size_t), ('pad', C.c_uint32 * 1)]


L.WebPConfigInitInternal.argtypes = [C.POINTER(Config), C.c_int, C.c_float, C.c_int]; L.WebPConfigInitInternal.restype = C.c_int
L.WebPValidateConfig.argtypes = [C.POINTER(Config)]; L.WebPValidateConfig.restype = C.c_int
L.WebPPictureInitInternal.argtypes = [C.POINTER(Picture), C.c_int]; L.WebPPictureInitInternal.restype = C.c_int
L.WebPEncode.argtypes = [C.POINTER(Config), C.POINTER(Picture)]; L.WebPEncode.restype = C.c_int
L.WebPMemoryWriterInit.argtypes = [C.POINTER(MemWriter)]; L.WebPMemoryWriterInit.restype = None
L.WebPMemoryWriterClear.argtypes = [C.POINTER(MemWriter)]; L.WebPMemoryWriterClear.restype = None
L.WebPDecodeYUV.argtypes = [C.c_char_p, C.c_size_t, C.POINTER(C.c_int), C.POINTER(C.c_int), C.POINTER(P8), C.POINTER(P8), C.POINTER(C.c_int), C.POINTER(C.c_int)]
L.WebPDecodeYUV.restype = P8
L.WebPFree.argtypes = [C.c_void_p]; L.WebPFree.restype = None
_MW = C.cast(L.WebPMemoryWrite, C.c_void_p).value


def read(path):
    data = open(path, 'rb').read(); w, h, ys, uvs = C.c_int(), C.c_int(), C.c_int(), C.c_int(); u, v = P8(), P8()
    y = L.WebPDecodeYUV(data, len(data), C.byref(w), C.byref(h), C.byref(u), C.byref(v), C.byref(ys), C.byref(uvs))
    if not y: raise ValueError('YUV で 読めない：' + path)
    W, H, cw, ch = w.value, h.value, (w.value + 1) // 2, (h.value + 1) // 2
    try:
        Y = np.ctypeslib.as_array(y, (H, ys.value))[:, :W].copy()
        U = np.ctypeslib.as_array(u, (ch, uvs.value))[:, :cw].copy(); V = np.ctypeslib.as_array(v, (ch, uvs.value))[:, :cw].copy()
    finally:
        L.WebPFree(y)
    return Y, U, V


def encode(Y, U, V, q, method=6):
    Y, U, V = (np.ascontiguousarray(a, np.uint8) for a in (Y, U, V)); H, W = Y.shape
    assert U.shape == V.shape == ((H + 1) // 2, (W + 1) // 2)
    cfg = Config()
    if not L.WebPConfigInitInternal(C.byref(cfg), 0, C.c_float(q), ABI): raise RuntimeError('config')
    cfg.method = method
    if not L.WebPValidateConfig(C.byref(cfg)): raise RuntimeError('config の 中身')
    pic = Picture()
    if not L.WebPPictureInitInternal(C.byref(pic), ABI): raise RuntimeError('picture')
    pic.use_argb = 0; pic.colorspace = 0; pic.width = W; pic.height = H
    pic.y = Y.ctypes.data_as(P8); pic.u = U.ctypes.data_as(P8); pic.v = V.ctypes.data_as(P8); pic.y_stride = W; pic.uv_stride = U.shape[1]
    mw = MemWriter(); L.WebPMemoryWriterInit(C.byref(mw)); pic.writer = _MW; pic.custom_ptr = C.cast(C.pointer(mw), C.c_void_p)
    ok = L.WebPEncode(C.byref(cfg), C.byref(pic))
    try:
        if not ok: raise RuntimeError(f'書けない（error {pic.error_code}）')
        return C.string_at(mw.mem, mw.size)
    finally:
        L.WebPMemoryWriterClear(C.byref(mw))


def rgb2yuv(rgb):
    """libwebp と 同じ（dsp/yuv.h の VP8RGBToY・U・V：BT.601 の せまい 範囲）。rgb：0〜255 の float（H×W×3）→ Y（H×W）・U・V（2×2 の 平均）"""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    Y = (16839 * r + 33059 * g + 6420 * b + (16 << 16) + (1 << 15)) / 65536.0
    H, W = r.shape; ph, pw = H % 2, W % 2
    s = np.pad(rgb, ((0, ph), (0, pw), (0, 0)), mode='edge').reshape((H + ph) // 2, 2, (W + pw) // 2, 2, 3).sum((1, 3))
    U = (-9719 * s[..., 0] - 19081 * s[..., 1] + 28800 * s[..., 2] + (128 << 18) + (1 << 17)) / 262144.0
    V = (28800 * s[..., 0] - 24116 * s[..., 1] - 4684 * s[..., 2] + (128 << 18) + (1 << 17)) / 262144.0
    return (np.clip(np.floor(a), 0, 255).astype(np.uint8) for a in (Y, U, V))


def patch(src, old_rgb, new_rgb, dst, q, method=6):
    """src の WebP の、old_rgb（src を ふつうに 読んだ もの：0〜255）と new_rgb で ちがう 点 だけ かえて dst に 書く。かえた 点の 数を かえす"""
    Y, U, V = read(src); old = np.asarray(old_rgb, np.float64); new = np.asarray(new_rgb, np.float64)
    assert old.shape == new.shape and old.shape[:2] == Y.shape
    ch = np.abs(new - old).max(2) > 0.5
    if ch.any():
        Yn, Un, Vn = rgb2yuv(new)
        Y = np.where(ch, Yn, Y)
        H, W = ch.shape; c2 = np.pad(ch, ((0, H % 2), (0, W % 2))).reshape((H + H % 2) // 2, 2, (W + W % 2) // 2, 2).any((1, 3))
        U = np.where(c2, Un, U); V = np.where(c2, Vn, V)
    open(dst, 'wb').write(encode(Y, U, V, q, method))
    return int(ch.sum())
