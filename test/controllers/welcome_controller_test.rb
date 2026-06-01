require 'test_helper'

class WelcomeControllerTest < ActionDispatch::IntegrationTest
  test "should get home" do
    get welcome_home_path
    assert_response :success
    assert_match(/show_by_type|commentable/i, response.body)
  end

  test "home does not render blank local_dttm stub when logged out" do
    get root_path
    assert_response :success
    assert_no_match %r{render root with local_dttm}, response.body
  end

  test "should get about" do
    get welcome_about_url
    assert_response :success
  end

  test "should get doc" do
    get welcome_doc_url
    assert_response :success
  end

end
