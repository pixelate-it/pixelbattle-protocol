#!/bin/bash

set -e

PROTO_DIR=proto
OUT_GO=generated/go
OUT_JS=generated/js

rm -rf generated/*

mkdir -p $OUT_GO
mkdir -p $OUT_JS

protoc \
  -I=$PROTO_DIR \
  --go_out=$OUT_GO \
  --go_opt=paths=source_relative \
  $(find $PROTO_DIR -name "*.proto")

pbjs -t static-module -w es6 -o generated/js/index.js $(find proto -name "*.proto")
pbts -o generated/js/index.d.ts generated/js/index.js