#!/bin/bash

set -e

echo "client_max_body_size 50M;" | sudo tee /etc/nginx/conf.d/client_max_body_size.conf
sudo systemctl reload nginx

