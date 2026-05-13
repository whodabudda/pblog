

class AttachEmbeddedImages
  URL_REGEX = %r{/rails/active_storage/blobs/(?:redirect/)?[^"'>]+}i

  def self.call(record, html)
    return if html.blank?
    return if record.instance_variable_get(:@_embedding_images)

    begin
      record.instance_variable_set(:@_embedding_images, true)

      urls = html.scan(URL_REGEX).uniq
      Rails.logger.info("Attaching embedded images urls: #{urls.inspect}")
      blobs = urls.filter_map do |url|
      # /rails/active_storage/blobs/redirect/:signed_id/:filename
      parts = url.split("/")
      signed_id = parts[5] || parts[4]
      blob = ActiveStorage::Blob.find_signed(signed_id) rescue nil
      Rails.logger.info("Resolved blob: signed_id=#{signed_id} blob_id=#{blob&.id}")
      blob
      end

      # Attach missing
      blobs.each do |blob|
        record.embedded_images.attach(blob) unless record.embedded_images.include?(blob)
      end

      # Detach ones no longer referenced
      record.embedded_images.each do |attachment|
        next if blobs.include?(attachment.blob)
        attachment.destroy
      end
    ensure
      record.instance_variable_set(:@_embedding_images, false)
    end
  end
end
