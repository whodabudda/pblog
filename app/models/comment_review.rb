class CommentReview < ApplicationRecord
  belongs_to :comment   
  belongs_to :user
  has_many_attached :embedded_images 

  after_commit -> { AttachEmbeddedImages.call(self, review_text) }, on: %i[create update]
end
