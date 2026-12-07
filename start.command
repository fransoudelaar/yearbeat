#!/bin/bash
cd "$(dirname "$0")"
open "http://127.0.0.1:8888/"
python3 -m http.server 8888 --bind 127.0.0.1
