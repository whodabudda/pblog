class CommentableContent < ApplicationRecord
	validate :publish_dt_cannot_be_in_the_past
	mount_uploader :picture, PictureUploader
	#has_many :comments, as: :commentable
	has_many :comments, foreign_key: :commentable_id
	belongs_to :created_by, class_name: "Admin"
 has_many_attached :embedded_images
  after_commit -> { AttachEmbeddedImages.call(self, content) }, on: %i[create update]

  def publish_dt_cannot_be_in_the_past
    if publish_dt.present? && publish_dt_will_change! && publish_dt < Date.today - 15.minutes
      errors.add(:publish_dt, "can't be in the past. Update the publish date or remove it")
    end
  end
end
