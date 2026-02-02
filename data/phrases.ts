
export interface Phrase {
    id: string
    category: 'greeting' | 'transport' | 'food' | 'shopping' | 'stay' | 'emergency'
    japanese: string
    romaji: string
    chinese: string
}

export const PHRASES: Phrase[] = [
    // Greeting
    { id: 'g1', category: 'greeting', japanese: 'こんにちは', romaji: 'Konnichiwa', chinese: '你好' },
    { id: 'g2', category: 'greeting', japanese: 'ありがとうございます', romaji: 'Arigatou gozaimasu', chinese: '謝謝' },
    { id: 'g3', category: 'greeting', japanese: 'すみません', romaji: 'Sumimasen', chinese: '不好意思 / 請問' },
    { id: 'g4', category: 'greeting', japanese: 'はい / いいえ', romaji: 'Hai / Iie', chinese: '是 / 不是' },
    { id: 'g5', category: 'greeting', japanese: '日本語がわかりません', romaji: 'Nihongo ga wakarimasen', chinese: '我不懂日文' },

    // Transport
    { id: 't1', category: 'transport', japanese: '由布院駅はどこですか？', romaji: 'Yufuin-eki wa doko desu ka?', chinese: '請問由布院站在哪裡？' },
    { id: 't2', category: 'transport', japanese: 'この電車は博多に行きますか？', romaji: 'Kono densha wa Hakata ni ikimasu ka?', chinese: '這班電車去博多嗎？' },
    { id: 't3', category: 'transport', japanese: 'タクシー乗り場はどこですか？', romaji: 'Takushi-noriba wa doko desu ka?', chinese: '計程車招呼站在哪裡？' },
    { id: 't4', category: 'transport', japanese: '地図を書いてもらえますか？', romaji: 'Chizu o kaite moraemasu ka?', chinese: '可以請你畫地圖給我嗎？' },

    // Food
    { id: 'f1', category: 'food', japanese: 'メニューをください', romaji: 'Menyu o kudasai', chinese: '請給我菜單' },
    { id: 'f2', category: 'food', japanese: 'これ一つください', romaji: 'Kore hitotsu kudasai', chinese: '請給我一份這個' },
    { id: 'f3', category: 'food', japanese: 'おすすめは何ですか？', romaji: 'Osusume wa nan desu ka?', chinese: '請問有什麼推薦的？' },
    { id: 'f4', category: 'food', japanese: '水をお願いします', romaji: 'Mizu o onegaishimasu', chinese: '請給我水' },
    { id: 'f5', category: 'food', japanese: 'お会計をお願いします', romaji: 'Okaikei o onegaishimasu', chinese: '麻煩結帳' },
    { id: 'f6', category: 'food', japanese: 'クレジットカードは使えますか？', romaji: 'Kurejitto kado wa tsukaemasu ka?', chinese: '可以用信用卡嗎？' },

    // Shopping
    { id: 's1', category: 'shopping', japanese: 'これを見せてください', romaji: 'Kore o misete kudasai', chinese: '可以讓我看看這個嗎？' },
    { id: 's2', category: 'shopping', japanese: 'いくらですか？', romaji: 'Ikura desu ka?', chinese: '請問多少錢？' },
    { id: 's3', category: 'shopping', japanese: '免税になりますか？', romaji: 'Menzei ni narimasu ka?', chinese: '請問可以免稅嗎？' },
    { id: 's4', category: 'shopping', japanese: '袋はいりません', romaji: 'Fukuro wa irimasen', chinese: '我不需要袋子' },

    // Stay
    { id: 'h1', category: 'stay', japanese: 'チェックインをお願いします', romaji: 'Chekku-in o onegaishimasu', chinese: '我要辦理入住' },
    { id: 'h2', category: 'stay', japanese: '荷物を預かってもらえますか？', romaji: 'Nimotsu o azukatte moraemasu ka?', chinese: '可以寄放行李嗎？' },
    { id: 'h3', category: 'stay', japanese: '朝食は何時ですか？', romaji: 'Choshoku wa nanji desu ka?', chinese: '早餐幾點開始？' },
    { id: 'h4', category: 'stay', japanese: 'Wi-Fiのパスワードを教えてください', romaji: 'Wi-Fi no pasuwado o oshiete kudasai', chinese: '請告訴我 Wi-Fi 密碼' },

    // Emergency
    { id: 'e1', category: 'emergency', japanese: '手伝ってください', romaji: 'Tetsudatte kudasai', chinese: '請幫幫我' },
    { id: 'e2', category: 'emergency', japanese: '警察を呼んでください', romaji: 'Keisatsu o yonde kudasai', chinese: '請幫我叫警察' },
    { id: 'e3', category: 'emergency', japanese: '病院に行きたいです', romaji: 'Byoin ni ikitai desu', chinese: '我想去醫院' },
    { id: 'e4', category: 'emergency', japanese: 'トイレはどこですか？', romaji: 'Toire wa doko desu ka?', chinese: '請問廁所在哪裡？' },
]

export const CATEGORIES: { id: Phrase['category'], label: string, icon: string }[] = [
    { id: 'greeting', label: '問候', icon: 'hand-left-outline' },
    { id: 'transport', label: '交通', icon: 'train-outline' },
    { id: 'food', label: '點餐', icon: 'restaurant-outline' },
    { id: 'shopping', label: '購物', icon: 'cart-outline' },
    { id: 'stay', label: '住宿', icon: 'bed-outline' },
    { id: 'emergency', label: '緊急', icon: 'alert-circle-outline' },
]
