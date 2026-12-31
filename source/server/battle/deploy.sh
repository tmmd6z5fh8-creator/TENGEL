#!/bin/bash
# テンゲル ネット対戦の サーバー（第4.268版・馬バトルは 第4.330版）を 組み立てる：Google Cloud の Cloud Shell に 1行 貼る だけ
#   gcloud config set project ＜プロジェクト＞ && curl -fsSL https://raw.githubusercontent.com/tmmd6z5fh8-creator/TENGEL/＜版＞/source/server/battle/deploy.sh | bash -s ＜版＞
#   ・＜版＞（コミット）の ファイル だけを 使う（index.js・core.js・horse.js・package.json・cb_rules.js・cb_net.js・tc/race の skills.js・cheer.js・duel.js・duel_room.js：アプリと 同じ ルール）
#   ・日本（asia-northeast1）の Cloud Run「tengel-battle」：だれでも 呼べる 入口（中で Firebase の ログインの しるしを 確かめる）・いちばん 多くて 3台・使わない ときは 0台
#   ・サーバー 専用の アカウント（tengel-battle）は Firestore の 読み書き だけ
#   ・もう 一度 流すと、同じ 名前の まま 新しい 版に なる（アプリの ルール〈cb_net.js の PROTO〉が かわった ときも これ）
#   ・ぜんぶ main の 中（全部 読みこんでから 動く：とちゅうまでしか 届かなかった ときは 何も しない）・gcloud が 字を 待たない（入力は /dev/null）
set -euo pipefail
main() {
  REF="${1:-}"
  if ! [[ "$REF" =~ ^[0-9a-f]{40}$ ]]; then echo "❌ 版（コミットの 40文字）を つけてね"; exit 1; fi
  P="$(gcloud config get-value project 2>/dev/null || true)"
  if [ -z "$P" ]; then echo "❌ プロジェクトが 決まって いないよ（gcloud config set project …）"; exit 1; fi
  REGION=asia-northeast1
  SVC=tengel-battle
  echo "▶ プロジェクト：$P（asia-northeast1）"
  NUM="$(gcloud projects describe "$P" --format='value(projectNumber)')"
  W="$(mktemp -d)"; cd "$W"
  BASE="https://raw.githubusercontent.com/tmmd6z5fh8-creator/TENGEL/$REF/source"
  for f in server/battle/index.js server/battle/core.js server/battle/horse.js server/battle/package.json cb/cb_rules.js cb/cb_net.js tc/race/skills.js tc/race/cheer.js tc/race/duel.js tc/race/duel_room.js; do
    curl -fsSL "$BASE/$f" -o "$(basename "$f")"
  done
  echo "▶ ファイル：$(ls | tr '\n' ' ')"
  echo "▶ 使う 機能を オンに する（Cloud Run・Cloud Build・Artifact Registry・Firestore ほか：はじめは 1〜2分）"
  gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com iam.googleapis.com cloudresourcemanager.googleapis.com compute.googleapis.com --quiet
  SA="$SVC@$P.iam.gserviceaccount.com"
  if ! gcloud iam service-accounts describe "$SA" >/dev/null 2>&1; then
    echo "▶ サーバー 専用の アカウントを 作る"
    gcloud iam service-accounts create "$SVC" --display-name="TENGER card battle server" --quiet
    sleep 8
  fi
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role=roles/datastore.user --condition=None --quiet >/dev/null
  # 組み立て（Cloud Build）が 使う アカウント（Compute Engine の いつもの アカウント）に 組み立ての 権限：できる まで 少し 待つ
  CSA="$NUM-compute@developer.gserviceaccount.com"
  for n in $(seq 1 12); do gcloud iam service-accounts describe "$CSA" >/dev/null 2>&1 && break; sleep 5; done
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$CSA" --role=roles/run.builder --condition=None --quiet >/dev/null 2>&1 || echo "  （組み立ての 権限は あとで：止まったら この 画面を 姫に 見せてね）"
  echo "▶ 古い 記録を 自動で 消す 決まり（試合は 30日・いまの 試合の しるしと 部屋は 1日）"
  for g in bt bu br ht hu hr; do
    gcloud firestore fields ttls update ex --collection-group="$g" --enable-ttl --async --quiet >/dev/null 2>&1 || echo "  （$g は あとで もう一度 流してね）"
  done
  echo "▶ 組み立てて 置く（数分 かかるよ）"
  gcloud run deploy "$SVC" --source . --region "$REGION" --service-account "$SA" --allow-unauthenticated \
    --max-instances 3 --min-instances 0 --cpu 1 --memory 256Mi --concurrency 80 --timeout 30 \
    --set-env-vars "GOOGLE_CLOUD_PROJECT=$P" --quiet
  URL="https://$SVC-$NUM.$REGION.run.app/"      # アプリが 使う 名前（決まった 形：サービス名-プロジェクトの 番号.地域.run.app）
  echo "▶ 確かめ：$URL"
  for n in $(seq 1 12); do
    if curl -fsS "$URL" 2>/dev/null | grep -q '"horse"'; then echo "✅ できたよ！ テンゲルの 通信対戦（カードバトルと 馬バトル）の サーバーが 動いて いるよ"; exit 0; fi
    sleep 5
  done
  U2="$(gcloud run services describe "$SVC" --region "$REGION" --format='value(status.url)' 2>/dev/null || true)"
  if [ -n "$U2" ] && curl -fsS "$U2/" 2>/dev/null | grep -q '"tengel-battle"'; then echo "⚠️ サーバーは 動いて いるけど、アプリの 行き先の 名前と ちがうよ。この 画面を 姫に 見せてね"; exit 1; fi
  echo "⚠️ 置けたけど まだ 返事が ないよ。1分 たってから もう一度 流してね（同じ 1行で 大丈夫）"
  exit 1
}
main "$@" < /dev/null
