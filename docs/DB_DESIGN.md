# DB設計ドキュメント

## テーブル一覧

| テーブル名 | 説明 |
|-----------|------|
| users | ユーザー（L1〜L3） |
| factories | 工場マスタ |
| processes | 工程マスタ |
| equipment | 設備マスタ |
| equipment_attachments | 付帯設備リンク |
| consumables | 消耗品マスタ |
| repair_requests | 修理依頼 |
| repair_works | 修理作業記録 |
| work_consumables | 作業使用消耗品 |
| custom_fields | カスタムフィールド定義 |
| custom_field_values | カスタムフィールド値 |

## ステータス定義

### repair_requests.status
| 値 | 表示名 |
|----|--------|
| pending | 未対応 |
| approved | 承認済 |
| in_progress | 対応中 |
| on_hold | 継続 |
| complete | 完了 |
| monitoring | 経過観察 |

### repair_requests.sub_status
| 値 | 表示名 |
|----|--------|
| waiting_parts | 部品納品待ち |
| waiting_maker | メーカー回答待ち |
| scheduling | 作業日調整中 |
| other | その他 |

### repair_requests.urgency
high / medium / low
