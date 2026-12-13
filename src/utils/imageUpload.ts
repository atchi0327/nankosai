import { supabase } from '../lib/supabase'; // ※お使いのsupabaseクライアントのパスに合わせて調整してください

/**
 * 画像を自動リサイズ・WebP圧縮して Supabase Storage にアップロードし、公開URLを返す
 */
export const uploadImageToStorage = async (
  file: File,
  folder: 'booths' | 'settings' | 'maps' | 'announcements' = 'booths',
  maxWidth = 800
): Promise<string> => {
  // 1. Canvasを使って画像を軽量WebPに変換
  const compressedBlob = await compressImageToWebP(file, maxWidth, 0.82);

  // 2. 重複しないファイル名を生成
  const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;

  // 3. Supabase Storage へアップロード
  const { error: uploadError } = await supabase.storage
    .from('festival-images')
    .upload(fileName, compressedBlob, {
      contentType: 'image/webp',
      cacheControl: '31536000', // 1年間ブラウザキャッシュを有効化
      upsert: false
    });

  if (uploadError) {
    throw new Error(`画像のアップロードに失敗しました: ${uploadError.message}`);
  }

  // 4. 公開URLを取得して返す（これをDBの logoUrl に保存する）
  const { data } = supabase.storage
    .from('festival-images')
    .getPublicUrl(fileName);

  return data.publicUrl;
};

/**
 * 画像ファイルを指定幅以下にリサイズして WebP の Blob に変換するヘルパー
 */
const compressImageToWebP = (
  file: File,
  maxWidth: number,
  quality: number
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvasの初期化に失敗しました'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('画像の圧縮変換に失敗しました'));
          }
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('画像の読み込みに失敗しました'));
    };

    img.src = objectUrl;
  });
};
