# テスト 用の 小さな サーバー（第4.253版）：python3 range_http.py <ポート> <フォルダ>
#   python3 -m http.server は「Range: bytes=〜」（一部分 だけ 読む）に 答えない ので、Chromium は 動画を とばして 流せない（currentTime を 決めても 0秒から）。
#   アプリの 中（ios/Tengel.swiftpm/AppFiles.swift）は Range → 206（Content-Range・Accept-Ranges: bytes）で 答える ので、テストも 同じ 形で 答える
#   /norange/ を 頭に つけた 道は Range に 答えない（python3 -m http.server と 同じ：とばせない 時の テスト）
import http.server, os, re, sys


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_head(self):
        self._norange = '/norange/' in self.path
        if self._norange:
            self.path = self.path.replace('/norange/', '/', 1)
            return super().send_head()
        rg = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rg or os.path.isdir(path) or not os.path.isfile(path):
            return super().send_head()
        m = re.match(r'bytes=(\d*)-(\d*)$', rg.strip())
        size = os.path.getsize(path)
        if not m or (not m.group(1) and not m.group(2)):
            return super().send_head()
        if m.group(1):
            a = int(m.group(1)); b = int(m.group(2)) if m.group(2) else size - 1
        else:
            a = max(0, size - int(m.group(2))); b = size - 1
        b = min(b, size - 1)
        if a > b or a >= size:
            self.send_response(416); self.send_header('Content-Range', f'bytes */{size}'); self.end_headers(); return None
        f = open(path, 'rb'); f.seek(a)
        self._left = b - a + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path)); self.send_header('Content-Range', f'bytes {a}-{b}/{size}')
        self.send_header('Content-Length', str(self._left)); self.send_header('Accept-Ranges', 'bytes'); self.end_headers()
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, '_left', None)
        if left is None:
            return super().copyfile(source, outputfile)
        while left > 0:
            buf = source.read(min(65536, left))
            if not buf:
                break
            outputfile.write(buf); left -= len(buf)
        self._left = None

    def end_headers(self):
        if not getattr(self, '_norange', False) and (not self._headers_buffer or b'Accept-Ranges' not in b''.join(self._headers_buffer)):
            self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()


if __name__ == '__main__':
    port, root = int(sys.argv[1]), sys.argv[2]
    os.chdir(root)
    http.server.ThreadingHTTPServer(('', port), H).serve_forever()
