#!/bin/sh
# Arma el sitio de remoteclosinginstitute.com: la landing (vsl/) queda en la raíz del dominio.
# No incluye la presentación comercial, el panel de prospectos ni los videos largos.
set -e
rm -rf public
mkdir -p public/videos
cp -R vsl/. public/
cp videos/testimonio-duvan-corto.mp4 videos/testimonio-yuli-corto.mp4 videos/testimonio-sergio-corto.mp4 public/videos/
