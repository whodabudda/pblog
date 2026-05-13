source 'https://rubygems.org'
gem 'bigdecimal'
gem 'mutex_m'
gem 'base64'
gem 'drb'
gem 'ostruct'

gem 'rails', '~> 7.2.0'

# Use SCSS for stylesheets
#gem 'cssbundling-rails'
gem 'jsbundling-rails'   #replaces webpacker
gem 'turbo-rails'
gem 'stimulus-rails'
gem 'dartsass-rails'  #required by bootstrap 5
gem 'sprockets-rails'   #needed for assets pipeline which is back in play with deprecation of webpack

gem 'mysql2'
# Use Puma as the app server
gem "puma"

######## Removed all these for Rails 7 upgrade #####################################
#gem 'concurrent-ruby', '1.3.4'
#gem 'webpacker' , :git => "git://github.com/rails/webpacker.git" # new with rails 6.x
#gem 'net-protocol', '< 0.2'  #effectively removes from list to avoid dependency issue
#gem "ffi", "< 1.17.0"   #need downgrade for github.com/ffi/ffi/issues/1103
#gem 'webpacker' , '~> 6.x'
#gem 'mini_racer'  #Used to communicate with javascript through V8
# Turbolinks makes navigating your web application faster. Read more: https://github.com/turbolinks/turbolinks
#gem 'turbolinks', '~> 5'
#group :development do
#    gem 'capistrano'
#    gem 'rvm1-capistrano3', require: false
#    gem 'capistrano-rails'
#    gem 'capistrano3-puma'
#    gem 'capistrano-bundler', '>= 1.1.0'
#    gem 'capistrano-faster-assets'
#    gem 'pry', '>= 0.12.2'
# Spring speeds up development by keeping your application running in the background. 
# Read more: https://github.com/rails/spring
#  gem 'spring'
#  gem 'spring-watcher-listen', '~> 2.0.0'
#end
######## End Rails 7 Rremovals ###################################################

gem 'social-share-button'

gem 'webpush'               # web notifications
gem 'serviceworker-rails'   # for serviceworker cacheing.  Not doing this yet.
gem 'browser'               # get browser name

#
#getting the master branch of webpacker because it has fixes not yet packaged
#
gem 'rubocop'               # check code integrity
gem 'redis'		    #this is the redis ruby client ie: redis.rb on github
gem 'redis-namespace'	    #needed to namespace the sidekiq instances
gem 'sidekiq'		    #sidekiq can run in systemd user space. redis runs in system space
gem 'sidekiq-status'	    #separate gem to keep track of sidekiq jobs

#
#devise for user login
#
gem "devise"

#carrierwave and mini_magick for file uploads, as in image files for user profiles
#
gem 'carrierwave'
gem 'mini_magick'

gem 'analytics-ruby', require: "segment"
######################## end of gems added by ppk


# Build JSON APIs with ease. Read more: https://github.com/rails/jbuilder
gem 'jbuilder'

group :development, :test do
  # Call 'byebug' anywhere in the code to stop execution and get a debugger console
  gem 'byebug', platform: :mri
  gem 'capybara'
  gem 'selenium-webdriver', '>= 4.11'
  # Use system testing [https://guides.rubyonrails.org/testing.html#system-testing]
  gem 'faker', '~> 2.20', group: :test
  gem 'rails-controller-testing'
  gem 'minitest-rails'
  gem 'minitest-hooks'
  gem 'factory_bot_rails'
end

group :development do
  # Access an IRB console on exception pages or by using <%= console %> anywhere in the code.
  gem 'web-console'
  gem 'listen', '~> 3.8'
  gem 'pry-rails'

end

# Windows does not include zoneinfo files, so bundle the tzinfo-data gem
gem 'tzinfo-data', platforms: [:mingw, :mswin, :x64_mingw, :jruby]

gem "actionview"
gem "activejob"
gem 'responders'  #responders gem is needed to use 'respond_with' after rails 4.x




