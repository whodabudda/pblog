class UploadsController < ApplicationController
  protect_from_forgery with: :exception

  def create
    file = params[:file]
    return render json: { error: "No file" }, status: :unprocessable_entity unless file

    blob = ActiveStorage::Blob.create_and_upload!(
      io: file,
      filename: file.original_filename,
      content_type: file.content_type
    )

    render json: { url: rails_blob_path(blob) }
  end
end
