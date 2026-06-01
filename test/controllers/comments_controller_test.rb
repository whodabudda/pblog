require "test_helper"

class CommentsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @content = commentable_contents(:one)
    @user = users(:one)
    @comment = comments(:one)
    sign_in @user
    sign_in admins(:one), scope: :admin
  end

  test "index redirects to home" do
    get comments_url
    assert_redirected_to welcome_home_path
  end

  test "new html redirects to article with notice" do
    get new_commentable_content_comments_url(commentable_content_id: @content.id)
    assert_redirected_to commentable_contents_show_by_id_path(id: @content.id)
    assert_equal "Use Add Comment on the article to open the comment form.", flash[:notice]
  end

  test "new turbo_stream renders modal form" do
    get new_commentable_content_comments_url(commentable_content_id: @content.id),
        as: :turbo_stream

    assert_response :success
    assert_equal Mime[:turbo_stream].to_s, response.media_type
    assert_includes response.body, "<turbo-stream"
    assert_includes response.body, 'target="pblog-modal-body"'
    assert_includes response.body, "Add comment"
  end

  test "edit html redirects to article with notice" do
    get edit_comment_url(@comment)
    assert_redirected_to commentable_contents_show_by_id_path(id: @comment.commentable_id)
    assert_match(/Edit/, flash[:notice])
  end

  test "edit turbo_stream renders modal form" do
    get edit_comment_url(@comment), as: :turbo_stream

    assert_response :success
    assert_equal Mime[:turbo_stream].to_s, response.media_type
    assert_includes response.body, 'target="pblog-modal-body"'
    assert_includes response.body, "Edit comment"
  end

  test "create turbo_stream success appends row and updates modal" do
    assert_difference("Comment.count", 1) do
      post comments_url,
           params: {
             comment: {
               comment_text: "<p>New comment from test</p>",
               commentable_id: @content.id,
               user_id: @user.id
             }
           },
           as: :turbo_stream
    end

    assert_response :success
    assert_equal Mime[:turbo_stream].to_s, response.media_type
    assert_includes response.body, 'target="comments_list"'
    assert_includes response.body, "comment-row"
    assert_includes response.body, "Comment saved"
    assert_includes response.body, 'target="pblog-modal-banner"'
  end

  test "create turbo_stream failure re-renders form with error banner" do
    assert_no_difference("Comment.count") do
      post comments_url,
           params: {
             comment: {
               commentable_id: @content.id,
               user_id: @user.id
             }
           },
           as: :turbo_stream
    end

    assert_response :unprocessable_entity
    assert_includes response.body, "pblog-modal-banner--error"
    assert_includes response.body, 'target="pblog-modal-body"'
  end

  test "create html failure redirects to article with alert" do
    assert_no_difference("Comment.count") do
      post comments_url,
           params: {
             comment: {
               commentable_id: @content.id,
               user_id: @user.id
             }
           }
    end

    assert_redirected_to commentable_contents_show_by_id_path(id: @content.id)
    assert flash[:alert].present?
  end
end
