# CHANGELOG — Class Submit

## Unreleased — 読み取りの増加を抑える（2026-12-24）
- 締切から30日を過ぎた課題は、生徒の画面では「過去の課題」にまとめ、開いた時だけ状況を読む。教員の画面では「提出状況を集計」を押した時だけ読む。
- 生徒の課題一覧を、1件ずつ順番ではなく同時に読むようにして表示を速くした。

## Unreleased
- 共通開発管理ファイル（devcore.json・AGENTS.md・CLAUDE.md・HANDOVER.md・ROADMAP.md・CHANGELOG.md）を追加

## 1.0β.6.5.6 まで（コミット履歴から作成、2026-12-09）
コミットの件名をそのまま日付ごとに並べています（英語の件名は原文のまま）。

### 2026-12-09
- Simplify admin navigation and compact resource dashboard
- Add administrator mode and manual Firebase resource dashboard
- Redesign mode selection with compact premium cards
- Remove banner footer whitespace and hide version label
- Unify section headings with navy accent and compact typography
- Add guarded group deletion preparation and console handoff
- Polish grading dashboard with compact metrics and grouped controls
- Hide graded cards immediately in ungraded filter while retaining pending saves
- Align assignment creation and grading controls
- Highlight class management entry on group cards
- Simplify navigation with direct teacher student mode switch
- Redesign teacher home with class management cards
- Add transactional roster repair and release
- Enlarge grading choice buttons for easier touch input

### 2026-12-08
- Add global app refresh button for installed home screen web app
- Share grading menu metadata with grading batches and show cached pending counts
- Reuse grading snapshot across batches with explicit refresh and mobile layout
- Limit grading batches to twenty oldest submissions and make count refresh explicit
- Expose grading loading stages and parallelize metadata; bump version
- Default grading to ungraded and bound metadata and photo requests with recoverable timeouts
- Polish student evaluation result as grade-themed award dashboard
- Redesign student assignment list with navy heading and responsive task cards
- Distinguish submission status and photo management actions by color
- Align ungraded count beside grading item title
- Show ungraded submitted student counts on each grading menu card
- Automatically show submission progress for published assignments
- Add compact assignment item tags, range entry and bulk scoring controls
- Style assignment scoring with compact grade columns and separate threshold panel
- Move collapsible student roster below assignment management
- Redesign teacher group dashboard with compact assignment cards and responsive actions
- Temporarily suspend Google student access while retaining teacher and anonymous trial access
- Increase header zoom from 120 to 123 percent
- Increase header zoom from 117 to 120 percent
- Fine tune banner zoom and trim small top and bottom margins
- Enlarge banner artwork 12 percent and trim lower whitespace without changing layout
- Preserve banner dimensions while preventing artwork clipping
- Match BB Education full-width rounded banner layout
- Remove padded banner and use balanced original artwork sizing
- Use uploaded 6:1 header artwork with responsive width and height caps
- ほか 20 件

### 2026-12-03
- Expand Class Submit title banner to full available width

### 2026-12-02
- Implement approved SABC laurel medal designs in compact evaluation panel
- Add experimental local OCR problem number candidates with manual confirmation
- Extend manual split submission to three source photos with page switching and crop progress
- Embed approved SABC grade artwork as Base64 and display in returned results

### 2026-12-01
- Compact returned results into two columns and omit answer photos
- Add direct bulk return action to grading menu
- Fix assignment deletion preflight collection access
- Remove oversized brand container and enforce compact header dimensions
- Add estimated Firestore answer image capacity dashboard
- Add guarded assignment deletion with related data preview and atomic batch
- Add grading filters, progress and compact brand sizing
- Add manual answer image cropping and first-return animation
- Refine compact navigation, assignment typography and dedicated evaluation screen
- Compact assignment lists, submission progress and return result styling
- Adjust brand banner to medium size beta 6.5.1
- Class Submit beta 6.5 compact feedback and assignment management
- Class Submit beta.6.4.1: collapsible roster and illustrated role cards
- Release Class Submit beta.6.4
