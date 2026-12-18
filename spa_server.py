#!/usr/bin/env python3
"""Local static server that mirrors the site's production URL behaviour.

Usage: python3 spa_server.py [port]   (default port: 8005)
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8005

# Old or alternate URLs -> canonical URL (301), same as .htaccess.
REDIRECTS = {
    "/Developer": "/Developer/",
    "/DieterClock_PrivacyPolicy": "/DieterClock/Privacy_Policy/",
    "/DieterClock_PrivacyPolicy.html": "/DieterClock/Privacy_Policy/",
    "/DieterClock/Privacy_Policy.html": "/DieterClock/Privacy_Policy/",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        target = REDIRECTS.get(self.path.split("?", 1)[0])
        if target:
            self.send_response(301)
            self.send_header("Location", target)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        # Directories without a trailing slash (e.g. /IvyMontgomery) are
        # redirected to their index.html by SimpleHTTPRequestHandler itself.
        super().do_GET()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with Server(("", PORT), Handler) as httpd:
        print(f"Serving on http://localhost:{PORT}  (Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
