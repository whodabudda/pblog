# This configuration file will be evaluated by Puma. The top-level methods that
# are invoked here are part of Puma's configuration DSL. For more information
# about methods provided by the DSL, see https://puma.io/puma/Puma/DSL.html.

# Puma starts a configurable number of processes (workers) and each process
# serves each request in a thread from an internal thread pool.
#
# The ideal number of threads per worker depends both on how much time the
# application spends waiting for IO operations and on how much you wish to
# to prioritize throughput over latency.
#
# As a rule of thumb, increasing the number of threads will increase how much
# traffic a given process can handle (throughput), but due to CRuby's
# Global VM Lock (GVL) it has diminishing returns and will degrade the
# response time (latency) of the application.
#
# The default is set to 3 threads as it's deemed a decent compromise between
# throughput and latency for the average Rails application.
#
# Any libraries that use a connection pool or another resource pool should
# be configured to provide at least as many connections as the number of
# threads. This includes Active Record's `pool` parameter in `database.yml`.# config/puma.rb
stdout_redirect "log/puma.stdout.log", "log/puma.stderr.log", true

threads_count = ENV.fetch("RAILS_MAX_THREADS", 3)
threads threads_count, threads_count

# Allow puma to be restarted by `bin/rails restart` command.
plugin :tmp_restart

# Specify the PID file. Defaults to tmp/pids/server.pid in development.
# In other environments, only set the PID file if requested.
pidfile ENV["PIDFILE"] if ENV["PIDFILE"]

#This port is NOT simply the default port.
#It will be listened on for HTTP traffic. The ssl_bind port below will be listend on for HTTPS traffic.
#If they both have the same port number, you will get a conflict, Address in Use error.
port ENV.fetch("PORT", 3000)
# HTTPS for development, reachable from the LAN at https://10.0.0.72:3443.
# The certificate is issued by the local minica CA (shared with mylife); trust
# ~/minica/minica.pem in the browser's OS. Override with SSL_KEY / SSL_CERT.
ssl_key  = ENV.fetch("SSL_KEY",  File.expand_path("~/minica/10.0.0.72/key.pem"))
ssl_cert = ENV.fetch("SSL_CERT", File.expand_path("~/minica/10.0.0.72/cert.pem"))
if File.exist?(ssl_key) && File.exist?(ssl_cert)
  ssl_bind "0.0.0.0", ENV.fetch("SSL_PORT", "3443"), {
    key:  ssl_key,
    cert: ssl_cert,
    verify_mode: "none"
  }
else
  puts "=== HTTPS disabled: #{ssl_cert} not found ==="
end
