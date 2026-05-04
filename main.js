// ページ遷移時に必ずトップへ戻る（ブラウザのスクロール位置復元を無効化）
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.addEventListener('load', () => {
    window.scrollTo(0, 0);
});

// ▼▼ NGワードリストの設定 ▼▼
const NG_WORDS = [
    "http", "https", "www.", ".com", ".net", ".jp", "稼げる", "儲かる", "副業", "アフィリエイト", "無料登録", "投資", "ビットコイン", "仮想通貨", "FX", "バイナリー", "オンラインカジノ", "ワンクリック", "メルマガ", "LINEID", "LINE@", "QRコード", "必ず当たる",
    "出会い", "パパ活", "ママ活", "円交", "裏垢", "セフレ", "素人", "動画", "エロ", "アダルト", "出会い系", "連絡先教えて",
    "バカ", "アホ", "クズ", "ゴミ", "キモい", "キモ", "ウザい", "ウザ", "消えろ", "底辺", "ブス", "デブ", "ガイジ", "タヒね", "氏ね", "基地外",
    "電話番号", "マイナンバー", "パスワード", "口座番号", "メアド", "クレカ"
];

// NGワードが含まれているかチェックする関数
function checkNGWords(text) {
    return NG_WORDS.some(word => text.includes(word));
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. サイト内検索機能
    const searchForms = document.querySelectorAll('.header-search');

    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q');

    if (query) {
        // 検索ボックスに入力した文字を残す
        searchForms.forEach(form => {
            const input = form.querySelector('input');
            if (input) input.value = query;
        });

        // コメントセクションとサイドバーを非表示（検索結果に集中させる）
        const commentsSection = document.querySelector('.comments-section');
        if (commentsSection) commentsSection.style.display = 'none';

        const postSingles = document.querySelectorAll('.post-single');
        if (postSingles.length > 0) {
            let matchCount = 0;
            const lowerQuery = query.toLowerCase();

            postSingles.forEach(post => {
                const content = post.textContent.toLowerCase();

                // 記事全体（タイトル＋本文）にキーワードが含まれているか判定
                if (content.includes(lowerQuery)) {
                    post.style.display = 'block';

                    // 【修正】検索結果は見出し（テキストリンク）のみにする
                    const titleElement = post.querySelector('.post-title');
                    const articleId = post.getAttribute('data-id');

                    // すでにリンク化されていなければリンクにする
                    if (titleElement && !titleElement.querySelector('a')) {
                        const originalText = titleElement.textContent;
                        // hrefにクエリパラメータを外したURLを指定してフル記事へ飛べるようにする
                        titleElement.innerHTML = `<a href="article.html#${articleId}" onclick="window.location.href='article.html#${articleId}'; return false;" style="text-decoration: underline; color: #069; cursor: pointer; font-size: 1.3rem;">${originalText}</a>`;
                    }

                    // 画像、本文、日付を隠してスッキリさせる
                    const thumb = post.querySelector('.post-thumb');
                    const contentDiv = post.querySelector('.post-content');
                    const dateSpan = post.querySelector('.post-date');
                    if (thumb) thumb.style.display = 'none';
                    if (contentDiv) contentDiv.style.display = 'none';
                    if (dateSpan) dateSpan.style.display = 'none';

                    // 検索結果用のコンパクトな余白調整
                    post.style.padding = '15px 25px';
                    post.style.marginBottom = '15px';

                    matchCount++;
                } else {
                    post.style.display = 'none';
                }
            });

            // 検索結果の件数メッセージを表示
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                const resultMsg = document.createElement('div');
                resultMsg.style.marginBottom = '20px';
                resultMsg.style.padding = '15px';
                resultMsg.style.backgroundColor = '#fff';
                resultMsg.style.borderRadius = '8px';
                resultMsg.style.borderLeft = '5px solid #a8c1a3';
                resultMsg.style.fontWeight = 'bold';
                resultMsg.style.fontSize = '1.1rem';
                resultMsg.innerHTML = `「<span style="color:#d9534f;">${query}</span>」の検索結果: ${matchCount}件`;
                mainContent.insertBefore(resultMsg, mainContent.firstChild);
            }
        }
    }

    // 2. サイドバーの自動生成 ＆ 個別記事の表示切り替え機能

    // 全記事のマスターデータ（★新記事を書いたらここを「最新順」に一番上に追加していく！）
    const ARTICLES_MASTER = [
        { id: 'article1', title: '新商品のリップを徹底レビュー！', href: 'article.html#article1' },
        { id: 'article2', title: '夏の紫外線対策スキンケア手順', href: 'article.html#article2' },
        { id: 'article3', title: '毛穴の黒ずみを防ぐ洗顔のコツとおすすめの泥パック', href: 'article.html#article3' },
        { id: 'article4', title: 'オーガニック成分100%の秘密。マヒト工場のこだわり', href: 'article.html#article4' },
        { id: 'article5', title: '【2026年版】ベストコスメ発表', href: 'article.html#article5' },
        { id: 'article6', title: '時短メイクで朝の5分を短縮', href: 'article.html#article6' },
        { id: 'article7', title: '夜用ナイトクリームの正しい使い方', href: 'article.html#article7' },
        { id: 'article8', title: '肌荒れが気になる日の特別ケア', href: 'article.html#article8' },
        { id: 'article9', title: '春のキャンペーン詳細情報', href: 'article.html#article9' },
        { id: 'article10', title: '正しいクレンジングの順番とは？', href: 'article.html#article10' },
        // ※ここに11件目、12件目…とデータが溜まっていっても、サイドバーには自動で上の10件しか表示されません。
    ];

    // ★追加：最新記事リストをサイドバーに自動生成する関数
    function renderLatestList() {
        const latestLists = document.querySelectorAll('#latest-list');
        if (latestLists.length === 0) return;

        latestLists.forEach(ul => {
            ul.innerHTML = '';
            // マスターデータの上から「10件だけ」を切り取って表示
            ARTICLES_MASTER.slice(0, 10).forEach(article => {
                const li = document.createElement('li');
                li.innerHTML = `<a href="${article.href}">${article.title}</a>`;
                ul.appendChild(li);
            });
        });
    }

    // 人気記事ランキングを読み込んでサイドバーに表示する関数
    function renderPopularList() {
        const popularLists = document.querySelectorAll('#popular-list');
        if (popularLists.length === 0) return;

        // localStorageからアクセス数を取得
        const pageViews = JSON.parse(localStorage.getItem('blog_pageviews') || '{}');

        // 全記事にアクセス数をマージしてソート
        const ranked = ARTICLES_MASTER.map(a => ({
            ...a,
            views: pageViews[a.id] || 0
        })).sort((a, b) => b.views - a.views);

        popularLists.forEach(ul => {
            ul.innerHTML = '';
            // アクセス数順に並び替えたものから「上位10件だけ」を表示
            ranked.slice(0, 10).forEach((article, i) => {
                const rank = i + 1;
                const li = document.createElement('li');

                let badge = '';
                if (rank === 1) badge = '<span style="margin-right:5px; font-size:1.2rem;">🥇</span>';
                else if (rank === 2) badge = '<span style="margin-right:5px; font-size:1.2rem;">🥈</span>';
                else if (rank === 3) badge = '<span style="margin-right:5px; font-size:1.2rem;">🥉</span>';

                li.innerHTML = `${badge}<a href="${article.href}">${article.title}</a>`;
                ul.appendChild(li);
            });
        });
    }

    // 最新記事と人気ランキングの初期描画を実行
    renderLatestList();
    renderPopularList();

    const postSingles = document.querySelectorAll('.post-single');

    // 検索モードでない場合のみ、単一記事の表示を行う
    if (postSingles.length > 0 && !query) {
        function showArticle() {
            // URLのハッシュ（#article1 など）を取得
            let hashId = window.location.hash.substring(1);

            // ハッシュが存在しないか、該当する記事がない場合はデフォルトで article1 を表示
            if (!hashId || !document.querySelector(`article[data-id="${hashId}"]`)) {
                hashId = 'article1';
                window.history.replaceState(null, null, `#${hashId}`);
            }

            // アクセス数を記録（同じセッション内では1回のみカウント）
            const sessionKey = `viewed_${hashId}`;
            if (!sessionStorage.getItem(sessionKey)) {
                sessionStorage.setItem(sessionKey, '1');
                const pageViews = JSON.parse(localStorage.getItem('blog_pageviews') || '{}');
                pageViews[hashId] = (pageViews[hashId] || 0) + 1;
                localStorage.setItem('blog_pageviews', JSON.stringify(pageViews));
                // ランキングを再描画
                renderPopularList();
            }

            // 全記事を非表示
            postSingles.forEach(article => {
                article.style.display = 'none';
                // 検索結果時のスタイル変更をリセット（念のため）
                article.style.padding = '40px';
                article.style.marginBottom = '0';
                const thumb = article.querySelector('.post-thumb');
                const contentDiv = article.querySelector('.post-content');
                const dateSpan = article.querySelector('.post-date');
                if (thumb) thumb.style.display = 'block';
                if (contentDiv) contentDiv.style.display = 'block';
                if (dateSpan) dateSpan.style.display = 'inline-block';
            });

            // 対象の記事だけを表示
            const targetArticle = document.querySelector(`article[data-id="${hashId}"]`);
            if (targetArticle) {
                targetArticle.style.display = 'block';
                window.scrollTo(0, 0); // ページトップへスクロール
            }
        }

        // 初期表示
        showArticle();

        // ページ遷移せずにハッシュが変更された時に表示を切り替え
        window.addEventListener('hashchange', showArticle);
    }

    // 3. 端末の固有指紋（フィンガープリント）生成機能
    function generateFingerprint() {
        return new Promise((resolve) => {
            const components = [];
            components.push(navigator.userAgent);
            components.push(`${screen.width}x${screen.height}x${screen.colorDepth}`);
            components.push(navigator.language);
            try {
                components.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
            } catch (e) {
                components.push('no-timezone');
            }
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 200;
                canvas.height = 50;
                ctx.textBaseline = 'top';
                ctx.font = "14px 'Arial'";
                ctx.textBaseline = 'alphabetic';
                ctx.fillStyle = '#f60';
                ctx.fillRect(125, 1, 62, 20);
                ctx.fillStyle = '#069';
                ctx.fillText("Fingerprint, Text 123 👩‍💻", 2, 15);
                ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
                ctx.fillText("Fingerprint, Text 123 👩‍💻", 4, 17);
                components.push(canvas.toDataURL());
            } catch (e) {
                components.push('canvas-fallback');
            }
            const rawString = components.join('|||');
            let hash = 0;
            for (let i = 0; i < rawString.length; i++) {
                const char = rawString.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            resolve('fp_' + Math.abs(hash).toString(36));
        });
    }

    // 4 & 5. コメント機能の復旧とイベント処理
    generateFingerprint().then(async fingerprint => {
        const commentsListElement = document.querySelector('.comments-list');
        if (!commentsListElement) return;

        window.blogDB = { comments: {}, replies: {}, votes: {}, reports: {} };

        window.loadDB = async function () {
            try {
                const res = await fetch('/api/data');
                if (res.ok) {
                    const data = await res.json();
                    window.blogDB = data;
                }
            } catch (e) {
                window.blogDB = {
                    comments: JSON.parse(localStorage.getItem('blog_user_comments_data')) || {},
                    replies: JSON.parse(localStorage.getItem('blog_user_replies_data')) || {},
                    votes: JSON.parse(localStorage.getItem('blog_comments_votes')) || {},
                    reports: JSON.parse(localStorage.getItem('blog_comments_reports')) || {}
                };
            }
        };

        window.saveDB = async function () {
            localStorage.setItem('blog_user_comments_data', JSON.stringify(window.blogDB.comments));
            localStorage.setItem('blog_user_replies_data', JSON.stringify(window.blogDB.replies));
            localStorage.setItem('blog_comments_votes', JSON.stringify(window.blogDB.votes));
            localStorage.setItem('blog_comments_reports', JSON.stringify(window.blogDB.reports));

            try {
                await fetch('/api/data', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(window.blogDB)
                });
            } catch (e) { }
        };

        await window.loadDB();

        window.loadReplies = function () {
            let hashId = window.location.hash.substring(1) || 'article1';
            const allSavedReplies = window.blogDB.replies;
            const articleReplies = allSavedReplies[hashId] || {};

            document.querySelectorAll('.comment-item').forEach(commentItem => {
                const commentId = commentItem.getAttribute('data-comment-id');
                if (!commentId || commentId.startsWith('reply-')) return;

                const replies = articleReplies[commentId] || [];
                const container = commentItem.querySelector('.replies-container');
                if (!container) return;

                const tree = container.querySelector('.replies-tree');
                const toggleBtn = container.querySelector('.btn-toggle-replies');

                tree.innerHTML = '';
                if (replies.length > 0) {
                    toggleBtn.style.display = 'inline-block';
                    toggleBtn.textContent = `返信 ${replies.length} 件を見る`;
                    replies.forEach(reply => {
                        const replyHTML = `
                            <div class="comment-item" data-comment-id="reply-${reply.id}" data-timestamp="${reply.id}">
                                <div class="comment-header">
                                    <span class="comment-author">ゲストユーザー</span>
                                    <span class="comment-date">${reply.date}</span>
                                </div>
                                <p class="comment-text">${reply.text}</p>
                                <div class="comment-actions">
                                    <button class="btn-reaction btn-like" data-type="like">👍 <span class="count">0</span></button>
                                    <button class="btn-reaction btn-dislike" data-type="dislike">👎 <span class="count">0</span></button>
                                    <button class="btn-report">違反コメント報告</button>
                                </div>
                            </div>
                        `;
                        tree.insertAdjacentHTML('beforeend', replyHTML);
                    });
                } else {
                    toggleBtn.style.display = 'none';
                }
            });
        };

        window.updateCommentUI = function () {
            document.querySelectorAll('.comment-item').forEach(commentItem => {
                const commentId = commentItem.getAttribute('data-comment-id');
                let hashId = window.location.hash.substring(1) || 'article1';
                const uniqueCommentId = hashId + '_' + commentId;

                const data = window.blogDB.reports[uniqueCommentId];
                if (data && data.deleted) {
                    commentItem.style.display = 'none';
                    return;
                }

                const likeBtn = commentItem.querySelector('.btn-like');
                const dislikeBtn = commentItem.querySelector('.btn-dislike');
                if (likeBtn && dislikeBtn) {
                    const votes = window.blogDB.votes[commentId] || {};
                    let likeCount = 0;
                    let dislikeCount = 0;
                    Object.values(votes).forEach(v => {
                        if (v === 'like') likeCount++;
                        if (v === 'dislike') dislikeCount++;
                    });
                    likeBtn.querySelector('.count').textContent = likeCount;
                    dislikeBtn.querySelector('.count').textContent = dislikeCount;
                    likeBtn.classList.toggle('active', votes[fingerprint] === 'like');
                    dislikeBtn.classList.toggle('active', votes[fingerprint] === 'dislike');
                }
            });
        };

        window.assignCommentNumbers = function () {
            const items = Array.from(document.querySelectorAll('.comment-item'));
            items.sort((a, b) => (parseInt(a.getAttribute('data-timestamp')) || 0) - (parseInt(b.getAttribute('data-timestamp')) || 0));
            items.forEach((item, index) => {
                let authorSpan = item.querySelector('.comment-header .comment-author');
                let numberSpan = item.querySelector('.comment-number');
                if (!numberSpan) {
                    numberSpan = document.createElement('span');
                    numberSpan.className = 'comment-number';
                    numberSpan.style.color = '#a8c1a3';
                    numberSpan.style.marginRight = '4px';
                    authorSpan.parentNode.insertBefore(numberSpan, authorSpan);
                }
                numberSpan.textContent = (index + 1) + '. ';
            });
        };

        window.loadReplies();
        window.updateCommentUI();
        window.assignCommentNumbers();

        commentsListElement.addEventListener('click', async function (e) {
            // いいね・低評価
            const reactionBtn = e.target.closest('.btn-reaction');
            if (reactionBtn && !reactionBtn.classList.contains('btn-reply')) {
                const commentItem = reactionBtn.closest('.comment-item');
                const commentId = commentItem.getAttribute('data-comment-id');
                const type = reactionBtn.getAttribute('data-type');
                if (!window.blogDB.votes[commentId]) window.blogDB.votes[commentId] = {};
                if (window.blogDB.votes[commentId][fingerprint] === type) delete window.blogDB.votes[commentId][fingerprint];
                else window.blogDB.votes[commentId][fingerprint] = type;
                await window.saveDB();
                window.updateCommentUI();
                return;
            }

            // 報告ボタン
            const reportBtn = e.target.closest('.btn-report');
            if (reportBtn) {
                if (!confirm('違反コメントとして報告しますか？')) return;
                const commentItem = reportBtn.closest('.comment-item');
                const commentId = commentItem.getAttribute('data-comment-id');
                let hashId = window.location.hash.substring(1) || 'article1';
                const uniqueCommentId = hashId + '_' + commentId;

                // データベースの準備
                if (!window.blogDB.reports[uniqueCommentId]) {
                    window.blogDB.reports[uniqueCommentId] = { deleted: false, reports: {} };
                }

                // すでに報告済みの場合は弾く
                if (window.blogDB.reports[uniqueCommentId].reports[fingerprint]) {
                    alert('すでに報告済みです。');
                    return;
                }

                // 今回の報告時間をミリ秒で記録
                const now = Date.now();
                window.blogDB.reports[uniqueCommentId].reports[fingerprint] = now;

                // ▼▼ 自動削除の判定ロジック ▼▼
                // 24時間（ミリ秒）前を計算
                const timeLimit = now - (24 * 60 * 60 * 1000);
                let validReportCount = 0;

                // 記録されている報告のうち、24時間以内のものをカウント
                for (const fp in window.blogDB.reports[uniqueCommentId].reports) {
                    if (window.blogDB.reports[uniqueCommentId].reports[fp] >= timeLimit) {
                        validReportCount++;
                    }
                }

                // 3件以上集まっていたら削除フラグを立てて、専用アラートを出す
                if (validReportCount >= 3) {
                    window.blogDB.reports[uniqueCommentId].deleted = true;
                    await window.saveDB();
                    alert('規定の報告回数（24時間以内に3件）に達したため、このコメントを自動削除しました。ご報告ありがとうございます！');
                } else {
                    // まだ3件に達していなければ通常の報告アラート
                    await window.saveDB();
                    alert('報告しました。');
                }

                // 画面の表示を更新（deletedフラグがtrueになっていればここでスッと消えます）
                window.updateCommentUI();
                return;
            }

            // 返信フォームを開く
            const replyBtn = e.target.closest('.btn-reply');
            if (replyBtn) {
                const commentItem = replyBtn.closest('.comment-item');
                if (commentItem.querySelector('.reply-form-wrapper')) {
                    commentItem.querySelector('.reply-form-wrapper').remove();
                    return;
                }
                const formHTML = `
                    <div class="reply-form-wrapper">
                        <textarea rows="2" placeholder="返信を入力..."></textarea>
                        <div class="reply-form-actions">
                            <button class="btn-cancel-reply">キャンセル</button>
                            <button class="btn-submit-reply">返信する</button>
                        </div>
                    </div>
                `;
                commentItem.querySelector('.comment-actions').insertAdjacentHTML('afterend', formHTML);
                return;
            }

            // 返信キャンセル
            if (e.target.closest('.btn-cancel-reply')) {
                e.target.closest('.reply-form-wrapper').remove();
                return;
            }

            // 返信送信
            if (e.target.closest('.btn-submit-reply')) {
                const wrapper = e.target.closest('.reply-form-wrapper');
                const commentItem = wrapper.closest('.comment-item');
                const parentCommentId = commentItem.getAttribute('data-comment-id');
                const textarea = wrapper.querySelector('textarea');
                const text = textarea.value.trim();

                if (!text) return;

                // 【追加】NGワードチェック（返信時）
                if (checkNGWords(text)) {
                    alert('入力されたコメントに不適切な言葉が含まれているため、投稿できません。');
                    return;
                }

                let hashId = window.location.hash.substring(1) || 'article1';
                const now = new Date();
                const dateString = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                const newReply = { id: Date.now(), text: text.replace(/[&<>'"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t])), date: dateString };

                if (!window.blogDB.replies[hashId]) window.blogDB.replies[hashId] = {};
                if (!window.blogDB.replies[hashId][parentCommentId]) window.blogDB.replies[hashId][parentCommentId] = [];
                window.blogDB.replies[hashId][parentCommentId].push(newReply);
                await window.saveDB();
                wrapper.remove();
                window.loadReplies();
                window.updateCommentUI();
                window.assignCommentNumbers();

                // 【追加】成功時のポップアップ
                alert('返信を投稿しました！');
                return;
            }

            // 返信ツリーの開閉
            const toggleBtn = e.target.closest('.btn-toggle-replies');
            if (toggleBtn) {
                const tree = toggleBtn.closest('.replies-container').querySelector('.replies-tree');
                const isHidden = tree.style.display === 'none' || tree.style.display === '';
                tree.style.display = isHidden ? 'block' : 'none';
                toggleBtn.textContent = isHidden ? '返信を閉じる' : `返信 ${tree.querySelectorAll('.comment-item').length} 件を見る`;
            }
        });
    });

    // 6. メインのコメント投稿機能
    const submitBtn = document.querySelector('.btn-submit-comment');
    const commentTextarea = document.querySelector('.comment-form textarea');
    const commentsListElement = document.querySelector('.comments-list');

    if (submitBtn && commentTextarea && commentsListElement) {
        async function loadUserComments() {
            await window.loadDB();
            document.querySelectorAll('.user-submitted-comment').forEach(el => el.remove());
            let hashId = window.location.hash.substring(1) || 'article1';
            const articleComments = window.blogDB.comments[hashId] || [];
            articleComments.forEach(comment => {
                const votes = window.blogDB.votes[`user-${comment.id}`] || {};
                let likeCount = 0, dislikeCount = 0;
                Object.values(votes).forEach(v => { if (v === 'like') likeCount++; if (v === 'dislike') dislikeCount++; });
                const commentHTML = `
                    <div class="comment-item user-submitted-comment" data-comment-id="user-${comment.id}" data-timestamp="${comment.id}">
                        <div class="comment-header">
                            <span class="comment-author">ゲストユーザー</span>
                            <span class="comment-date">${comment.date}</span>
                        </div>
                        <p class="comment-text">${comment.text}</p>
                        <div class="comment-actions">
                            <button class="btn-reaction btn-like" data-type="like">👍 <span class="count">${likeCount}</span></button>
                            <button class="btn-reaction btn-dislike" data-type="dislike">👎 <span class="count">${dislikeCount}</span></button>
                            <button class="btn-reaction btn-reply">💬 返信</button>
                            <button class="btn-report">違反コメント報告</button>
                        </div>
                        <div class="replies-container">
                            <button class="btn-toggle-replies" style="display: none;">返信ツリーを開く</button>
                            <div class="replies-tree" style="display: none;"></div>
                        </div>
                    </div>
                `;
                commentsListElement.insertAdjacentHTML('beforeend', commentHTML);
            });
            window.loadReplies();
            window.updateCommentUI();
            window.assignCommentNumbers();
        }

        loadUserComments();
        window.addEventListener('hashchange', loadUserComments);

        submitBtn.addEventListener('click', async () => {
            const text = commentTextarea.value.trim();
            if (!text) return;

            // 【追加】NGワードチェック（メインコメント時）
            if (checkNGWords(text)) {
                alert('入力されたコメントに不適切な言葉が含まれているため、投稿できません。');
                return;
            }

            let hashId = window.location.hash.substring(1) || 'article1';
            const now = new Date();
            const dateString = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            const newComment = { id: Date.now(), text: text.replace(/[&<>'"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t])), date: dateString };

            if (!window.blogDB.comments[hashId]) window.blogDB.comments[hashId] = [];
            window.blogDB.comments[hashId].push(newComment);
            await window.saveDB();
            commentTextarea.value = '';
            loadUserComments();

            // 【追加】成功時のポップアップ
            alert('コメントを投稿しました！');
        });
    }
});
