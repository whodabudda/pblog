--Key and cert files in this directory were generated using this command
--Everything needs to be secured with 600, just like the $HOME/.ssh directory
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout dev.key -out dev.crt -days 365 \
  -subj "/CN=localhost"
