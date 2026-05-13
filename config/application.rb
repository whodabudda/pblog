require_relative "boot"

require "rails/all"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module Pblog
  class Application < Rails::Application
       config.assets.paths << Rails.root.join('node_modules')
# ppk 09/19/2017
# This module was added so that environment variables
# containing values for passwords and keys can be read from secure files.
# For some reason, they must be read from application.rb.  There are
# problems with puma startup if they are read from environments/production.rb
# Furthermore, application.rb cannot be symbolically linked to the capistrano
# shared directory because of the relative read of 'boot', and other errors
# of an obscure nature.
#

        config.before_configuration do
          env_file = File.join(Rails.root, '/config/', 'local_env.yml')
          if File.exist?(env_file)
                config_keys = File.read(env_file)
                config_keys = YAML.load(config_keys,aliases: true)[Rails.env]
                config_keys.each do |key, value|
                        ENV[key.to_s.upcase] = value
                end
#         else
#               Rails.logger.info "Did NOT find #{env_file}"
          end

        # PPK 09/09/2019 These paths will be ignored when redirecting the user to last visited page
        # Devise routes need to always be here, so that a redirect loop does not occur
        # after signing in
        config.ignored_paths = %W(/users/sign_in /users/sign_up /users/password /users/sign_out /users/confirm_password /users/password/edit /users/password/new /admins/sign_in /admins/sign_up /admins/password/edit /admins/password /admins/sign_out /admins/confirm_password)
        config.eager_load_paths += %W(#{config.root}/lib/classes)
        end

    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 7.2

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

   # Settings in config/environments/* take precedence over those specified here.
    # Application configuration should go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded.
    config.enable_dependency_loading = true
        config.autoload_paths += %W(#{config.root}/lib/classes)  #ppk 12/07/19 auto include custom classes
        config.active_job.queue_adapter = :sidekiq  #ppk 12/21/2019  added sidekiq gem

    # Configuration for the application, engines, and railties goes here.
    #
    # These settings can be overridden in specific environments using the files
    # in config/environments, which are processed later.
    #
    # config.time_zone = "Central Time (US & Canada)"
    # config.eager_load_paths << Rails.root.join("extras")
  end
end
