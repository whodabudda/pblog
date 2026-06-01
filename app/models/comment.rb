class Comment < ApplicationRecord
  #belongs_to :commentable, polymorphic: false
  belongs_to :commentable_content, foreign_key: :commentable_id
  belongs_to :user
  has_many :comment_reviews
  has_many_attached :embedded_images

  validates :comment_text, presence: true
  #def commentable_type=(sType)
  #   super(sType.to_s.classify.constantize.base_class.to_s)
  #end
after_commit -> { AttachEmbeddedImages.call(self, comment_text) }, on: %i[create update]
end
