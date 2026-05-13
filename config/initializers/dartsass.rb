#The scss files in assets/stylesheets and their target entry point file that
#is compiled and saved to assets/builds.  Beware of conflicts with files
#created by yarn build,  they are written to the same directory and will write over each other.
#Rails.application.config.dartsass.builds = {
#  "bootstrap.scss" => "bootstrap.css",
#  "pblog.scss" => "pblog.css"
#}
Rails.application.config.dartsass.builds = {
  "application.scss" => "application.css"   # remove pblog entry
}
#
Rails.application.config.dartsass.load_paths = [
  "node_modules"                            # add node_modules so @import "bootstrap/scss/bootstrap" resolves correctly
]

