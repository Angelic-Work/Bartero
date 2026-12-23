#!/bin/bash

set -e

install_libmagic() {
  echo "Installing libmagic on Amazon Linux 2023..."
  if command -v dnf &> /dev/null; then
    dnf install -y file file-devel
  else
    echo "Unsupported OS. Please install libmagic manually."
    exit 1
  fi
}

install_libmagic
