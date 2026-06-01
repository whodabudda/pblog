# Devise sign-in helpers for integration and system tests.
module DeviseTestHelper
  FIXTURE_PASSWORD = "password"

  def sign_in_user(fixture_name = :one)
    sign_in users(fixture_name)
  end

  def sign_in_admin(fixture_name = :one)
    sign_in admins(fixture_name), scope: :admin
  end

  # ApplicationController requires user + admin for new/create/update.
  def sign_in_blogger(user_fixture = :one, admin_fixture = :one)
    sign_in_user(user_fixture)
    sign_in_admin(admin_fixture)
  end

  # admin_on? in views checks session[:current_admin_id] after utils#toggleAdmin.
  def enable_admin_mode!(admin_fixture = :one)
    get welcome_home_path
    session[:current_admin_id] = admins(admin_fixture).id
  end
end
