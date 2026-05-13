namespace :embedded_images do
  desc "Attach embedded images for existing records"
  task backfill: :environment do
    CommentableContent.find_each { |r| AttachEmbeddedImages.call(r, r.content) }
    Comment.find_each { |r| AttachEmbeddedImages.call(r, r.comment_text) }
    CommentReview.find_each { |r| AttachEmbeddedImages.call(r, r.review_text) }
  end
end
