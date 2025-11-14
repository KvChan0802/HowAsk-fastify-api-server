# Makefile for SAM build process
.PHONY: build sam-build

build:
	npm run build:sam

sam-build: build
	sam build



