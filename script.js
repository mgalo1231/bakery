// ========== 加载页面 ==========
window.addEventListener('load', function() {
    const loader = document.querySelector('.loader');
    if (loader) {
        // 等待进度条动画完成后隐藏
        setTimeout(() => {
            loader.classList.add('hidden');
            // 完全隐藏后移除元素
            setTimeout(() => {
                loader.style.display = 'none';
            }, 600);
        }, 2200); // 进度条动画2s + 缓冲200ms
    }
});

// ========== 全屏导航菜单 ==========
document.addEventListener('DOMContentLoaded', function() {
    const menuBtn = document.querySelector('.menu-btn');
    const navClose = document.querySelector('.nav-close');
    const fullscreenNav = document.querySelector('.fullscreen-nav');
    const navLinks = document.querySelectorAll('.fullscreen-nav .nav-link');
    
    if (menuBtn && fullscreenNav) {
        // 打开菜单
        menuBtn.addEventListener('click', () => {
            fullscreenNav.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
        
        // 关闭菜单
        navClose.addEventListener('click', () => {
            fullscreenNav.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        // 点击链接后关闭菜单
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                fullscreenNav.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // ESC 键关闭菜单
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && fullscreenNav.classList.contains('active')) {
                fullscreenNav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const leftSlider = document.querySelector('.left-slider');
    const rightSlider = document.querySelector('.right-slider');
    
    // 获取原始幻灯片
    const originalLeftSlides = Array.from(leftSlider.querySelectorAll('.slide'));
    const originalRightSlides = Array.from(rightSlider.querySelectorAll('.slide'));
    const slideCount = originalLeftSlides.length;
    
    // === 左侧：向上滚动 ===
    const firstLeftClone = originalLeftSlides[0].cloneNode(true);
    leftSlider.appendChild(firstLeftClone);
    
    // === 右侧：向下滚动 ===
    for (let i = originalRightSlides.length - 1; i >= 0; i--) {
        const clone = originalRightSlides[i].cloneNode(true);
        rightSlider.insertBefore(clone, rightSlider.firstChild);
    }
    
    // 动画参数
    const transitionDuration = 1500;
    const pauseDuration = 3000;
    
    let currentIndex = 0;
    
    // 初始化右侧位置
    rightSlider.style.transform = `translateY(-${slideCount * 100}vh)`;
    
    // 同步滚动函数
    function moveToNext() {
        currentIndex++;
        
        leftSlider.style.transition = `transform ${transitionDuration}ms ease-in-out`;
        rightSlider.style.transition = `transform ${transitionDuration}ms ease-in-out`;
        
        leftSlider.style.transform = `translateY(-${currentIndex * 100}vh)`;
        
        const rightPosition = slideCount - currentIndex;
        rightSlider.style.transform = `translateY(-${rightPosition * 100}vh)`;
        
        setTimeout(() => {
            if (currentIndex === slideCount) {
                leftSlider.style.transition = 'none';
                rightSlider.style.transition = 'none';
                
                currentIndex = 0;
                
                leftSlider.style.transform = 'translateY(0)';
                rightSlider.style.transform = `translateY(-${slideCount * 100}vh)`;
                
                void leftSlider.offsetHeight;
                void rightSlider.offsetHeight;
            }
        }, transitionDuration);
    }
    
    // 自动轮播
    setInterval(moveToNext, transitionDuration + pauseDuration);

    // ============================
    // 滚动逻辑
    // ============================
    const mainVisual = document.querySelector('.main-visual');
    const storyContent = document.querySelector('.story-content');
    const storyWrapper = document.querySelector('.story-wrapper');

    const newsWrapper = document.querySelector('.news-wrapper');
    const newsSection = document.querySelector('.news-section');
    const menuWrapper = document.querySelector('.menu-wrapper');
    const menuSection = document.querySelector('.menu-section');
    const addressWrapper = document.querySelector('.address-wrapper');
    const addressSection = document.querySelector('.address-section');

    function clamp01(x) {
        return Math.max(0, Math.min(1, x));
    }

    // 动画触发函数
    function triggerAnimations(section) {
        if (!section) return;
        const elements = section.querySelectorAll('.animate-on-enter:not(.animated)');
        elements.forEach(el => {
            el.classList.add('animated');
        });
    }

    // 重置动画（用于重新进入时）
    function resetAnimations(section) {
        if (!section) return;
        const elements = section.querySelectorAll('.animate-on-enter.animated');
        elements.forEach(el => {
            el.classList.remove('animated');
        });
    }

    let vh = window.innerHeight;
    let ticking = false;

    // 缓存上一帧的值
    let lastStoryY = null;
    let lastStoryVisible = null;
    let lastNewsT = null;
    let lastMenuT = null;
    let lastAddressT = null;

    // 动画状态追踪
    let newsAnimated = false;
    let menuAnimated = false;
    let addressAnimated = false;

    function update() {
        const y = window.scrollY;
        vh = window.innerHeight;

        const mainBottom = mainVisual ? (mainVisual.offsetTop + mainVisual.offsetHeight) : 0;
        const storyStart = mainBottom;
        const storyEnd = storyStart + vh * 0.9;

        // ===== Story content 动画（保持不变）=====
        const pStory = clamp01((y - storyStart) / (storyEnd - storyStart));
        const startY = 120;
        const endY = -15;
        const curY = startY - (startY - endY) * pStory;

        if (storyContent) {
            if (lastStoryY !== curY) {
                lastStoryY = curY;
                storyContent.style.transform = `translateX(-50%) translateY(${curY}%)`;
            }
            const visible = y >= storyStart;
            if (lastStoryVisible !== visible) {
                lastStoryVisible = visible;
                storyContent.style.opacity = visible ? '1' : '0';
            }
        }

        // ===== NEWS 覆盖 story =====
        if (newsSection && newsWrapper) {
            // news 覆盖开始点（story-content 动画完成后再延迟一段距离）
            // storyEnd = storyStart + vh * 0.9，再加 vh * 0.8 让用户有时间看 story 内容
            const newsStart = storyEnd + vh * 0.2;
            const newsEnd = newsStart + vh;
            const newsCoverProgress = clamp01((y - newsStart) / (newsEnd - newsStart));
            
            // news 内容高度和可滚动距离
            const newsHeight = newsSection.scrollHeight;
            const maxNewsScroll = Math.max(0, newsHeight - vh);
            
            // news 覆盖完成后的滚动距离
            const newsScrollStart = newsEnd;
            // 让 news 有足够的滚动空间来展示内容，然后再被 menu 覆盖
            const newsScrollRange = maxNewsScroll + vh * 0.5; // 额外 0.5vh 用于触发 menu 覆盖
            
            // 当前相对于覆盖完成点的滚动距离
            const scrollSinceCoverComplete = y - newsScrollStart;
            
            if (y < newsStart) {
                // 还没开始覆盖，隐藏在屏幕下方
                if (lastNewsT !== 100) {
                    lastNewsT = 100;
                    newsSection.style.transform = 'translateY(100vh)';
                    // 重置动画状态
                    newsAnimated = false;
                    resetAnimations(newsSection);
                }
            } else if (newsCoverProgress < 1) {
                // 正在覆盖 story - 上边缘出现时触发动画
                if (!newsAnimated) {
                    newsAnimated = true;
                    triggerAnimations(newsSection);
                }
                const t = (1 - newsCoverProgress) * 100;
                if (lastNewsT !== t) {
                    lastNewsT = t;
                    newsSection.style.transform = `translateY(${t}vh)`;
                }
            } else if (scrollSinceCoverComplete <= maxNewsScroll) {
                // 覆盖完成，正常滚动展示内容
                // news 向上移动来展示底部内容
                const scrollAmount = Math.max(0, scrollSinceCoverComplete);
                const t = -scrollAmount;
                if (lastNewsT !== t) {
                    lastNewsT = t;
                    newsSection.style.transform = `translateY(${t}px)`;
                }
            } else {
                // news 内容展示完毕，固定住等待被 menu 覆盖
                const t = -maxNewsScroll;
                if (lastNewsT !== t) {
                    lastNewsT = t;
                    newsSection.style.transform = `translateY(${t}px)`;
                }
            }
        }

        // ===== MENU 覆盖 NEWS =====
        if (menuSection && menuWrapper && newsWrapper) {
            // menu 开始覆盖的时机：当 news 内容展示完毕后
            // 注意：newsStart 要和上面的 NEWS 逻辑保持一致
            const newsStartForMenu = storyEnd + vh * 0.8;
            const newsEndForMenu = newsStartForMenu + vh;
            const newsHeight = newsSection ? newsSection.scrollHeight : vh;
            const maxNewsScroll = Math.max(0, newsHeight - vh);
            
            // menu 开始覆盖的 scrollY（news 内容展示完后再延迟一些）
            const menuCoverStart = newsEndForMenu + maxNewsScroll + vh * 0.5;
            const menuCoverEnd = menuCoverStart + vh;
            const menuCoverProgress = clamp01((y - menuCoverStart) / (menuCoverEnd - menuCoverStart));
            
            // menu 内容高度和可滚动距离
            const menuHeight = menuSection.scrollHeight;
            const maxMenuScroll = Math.max(0, menuHeight - vh);
            
            // menu 覆盖完成后的滚动距离
            const menuScrollStart = menuCoverEnd;
            const scrollSinceMenuCoverComplete = y - menuScrollStart;

            if (y < menuCoverStart) {
                // 还没开始覆盖
                if (lastMenuT !== 100) {
                    lastMenuT = 100;
                    menuSection.style.transform = 'translateY(100vh)';
                    // 重置动画状态
                    menuAnimated = false;
                    resetAnimations(menuSection);
                }
            } else if (menuCoverProgress < 1) {
                // 正在覆盖 news - 上边缘出现时触发动画
                if (!menuAnimated) {
                    menuAnimated = true;
                    triggerAnimations(menuSection);
                }
                const t = (1 - menuCoverProgress) * 100;
                if (lastMenuT !== t) {
                    lastMenuT = t;
                    menuSection.style.transform = `translateY(${t}vh)`;
                }
            } else if (scrollSinceMenuCoverComplete <= maxMenuScroll) {
                // 覆盖完成，正常滚动展示内容
                const scrollAmount = Math.max(0, scrollSinceMenuCoverComplete);
                const t = -scrollAmount;
                if (lastMenuT !== t) {
                    lastMenuT = t;
                    menuSection.style.transform = `translateY(${t}px)`;
                }
            } else {
                // menu 内容展示完毕，固定住等待被 address 覆盖
                const t = -maxMenuScroll;
                if (lastMenuT !== t) {
                    lastMenuT = t;
                    menuSection.style.transform = `translateY(${t}px)`;
                }
            }
        }

        // ===== ADDRESS 覆盖 MENU =====
        if (addressSection && addressWrapper && menuWrapper && newsWrapper) {
            // 计算 address 开始覆盖的时机（和上面的计算保持一致）
            const newsStartForAddr = storyEnd + vh * 0.8;
            const newsEndForAddr = newsStartForAddr + vh;
            const newsHeight = newsSection ? newsSection.scrollHeight : vh;
            const maxNewsScroll = Math.max(0, newsHeight - vh);
            
            const menuCoverStartForAddr = newsEndForAddr + maxNewsScroll + vh * 0.3;
            const menuCoverEndForAddr = menuCoverStartForAddr + vh;
            const menuHeight = menuSection ? menuSection.scrollHeight : vh;
            const maxMenuScroll = Math.max(0, menuHeight - vh);
            
            // address 开始覆盖的 scrollY（menu 内容展示完后再延迟一些）
            const addressCoverStart = menuCoverEndForAddr + maxMenuScroll + vh * 0.5;
            const addressCoverEnd = addressCoverStart + vh;
            const addressCoverProgress = clamp01((y - addressCoverStart) / (addressCoverEnd - addressCoverStart));

            // address 内容高度和可滚动距离
            const addressHeight = addressSection.scrollHeight;
            const maxAddressScroll = Math.max(0, addressHeight - vh);
            
            // address 覆盖完成后的滚动
            const addressScrollStart = addressCoverEnd;
            const scrollSinceAddressCoverComplete = y - addressScrollStart;

            if (y < addressCoverStart) {
                // 还没开始覆盖
                if (lastAddressT !== 100) {
                    lastAddressT = 100;
                    addressSection.style.transform = 'translateY(100vh)';
                    // 重置动画状态
                    addressAnimated = false;
                    resetAnimations(addressSection);
                }
            } else if (addressCoverProgress < 1) {
                // 正在覆盖 menu - 上边缘出现时触发动画
                if (!addressAnimated) {
                    addressAnimated = true;
                    triggerAnimations(addressSection);
                }
                const t = (1 - addressCoverProgress) * 100;
                if (lastAddressT !== t) {
                    lastAddressT = t;
                    addressSection.style.transform = `translateY(${t}vh)`;
                }
            } else {
                // 覆盖完成，正常滚动展示内容
                const scrollAmount = Math.min(Math.max(0, scrollSinceAddressCoverComplete), maxAddressScroll);
                const t = -scrollAmount;
                if (lastAddressT !== t) {
                    lastAddressT = t;
                    addressSection.style.transform = `translateY(${t}px)`;
                }
            }
        }

        ticking = false;
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
        vh = window.innerHeight;
        requestAnimationFrame(update);
    }, { passive: true });
    
    // 初始化
    update();

    // ========== 导航跳转 ==========
    // 由于页面使用 fixed 定位，需要自定义跳转逻辑
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // 重新计算滚动位置（因为 vh 可能变化）
            const currentVh = window.innerHeight;
            const mainBottom = mainVisual ? (mainVisual.offsetTop + mainVisual.offsetHeight) : 0;
            const storyStartPos = mainBottom;
            const storyEndPos = storyStartPos + currentVh * 0.9;
            
            let scrollTarget = 0;
            
            if (targetId === 'home') {
                scrollTarget = 0;
            } else if (targetId === 'story') {
                // 跳转到 story 内容开始显示的位置
                scrollTarget = storyStartPos + currentVh * 0.3;
            } else if (targetId === 'news') {
                // 跳转到 news 标题露出的位置（刚开始覆盖）
                const newsStartPos = storyEndPos + currentVh * 0.8;
                scrollTarget = newsStartPos + currentVh * 0.3;
            } else if (targetId === 'menu') {
                // 跳转到 menu 标题露出的位置
                const newsStartPos = storyEndPos + currentVh * 0.8;
                const newsCoverComplete = newsStartPos + currentVh;
                const maxNewsScroll = currentVh * 0.8;
                const menuCoverStartPos = newsCoverComplete + maxNewsScroll + currentVh * 0.5;
                scrollTarget = menuCoverStartPos + currentVh * 0.3;
            } else if (targetId === 'address') {
                // 跳转到 address 标题露出的位置
                const newsStartPos = storyEndPos + currentVh * 0.8;
                const newsCoverComplete = newsStartPos + currentVh;
                const maxNewsScroll = currentVh * 0.8;
                const menuCoverStartPos = newsCoverComplete + maxNewsScroll + currentVh * 0.5;
                const menuCoverComplete = menuCoverStartPos + currentVh;
                const maxMenuScroll = currentVh * 0.8;
                const addressCoverStartPos = menuCoverComplete + maxMenuScroll + currentVh * 0.5;
                scrollTarget = addressCoverStartPos + currentVh * 0.3;
            }
            
            window.scrollTo({
                top: scrollTarget,
                behavior: 'smooth'
            });
        });
    });
});

// ========== カレンダー機能 ==========
document.addEventListener('DOMContentLoaded', function() {
    const calendarDays = document.querySelector('.calendar-days');
    const monthYearDisplay = document.querySelector('.calendar-month-year');
    const prevBtn = document.querySelector('.prev-month');
    const nextBtn = document.querySelector('.next-month');
    const eventsList = document.querySelector('.events-list');
    
    if (!calendarDays) return;
    
    let currentDate = new Date();
    
    // 店舗イベントデータ（詳細情報付き）
    const eventDetails = {
        // 2026年1月
        '2026-01-15': { type: 'new-product', title: '冬季限定クロワッサン発売', desc: 'バターたっぷりの冬季限定クロワッサンが登場！' },
        '2026-01-20': { type: 'event', title: 'パン作り体験教室', desc: '初心者向けのパン作り体験。', reservation: true },
        '2026-01-25': { type: 'event', title: 'コーヒーペアリングイベント', desc: '特選コーヒーとパンのマリアージュをお楽しみください。', reservation: true },
        
        // 2026年2月
        '2026-02-01': { type: 'new-product', title: 'バレンタイン限定パン発売', desc: 'チョコレートを使った特別なパンが登場。' },
        '2026-02-11': { type: 'event', title: '建国記念の日 特別営業', desc: '祝日特別メニューをご用意しております。' },
        '2026-02-14': { type: 'new-product', title: 'バレンタインギフトセット', desc: '大切な人への贈り物に最適なセットです。' },
        '2026-02-22': { type: 'event', title: 'フランスパン祭り', desc: 'バゲット、カンパーニュなど豊富に取り揃え。' },
        
        // 2026年3月
        '2026-03-03': { type: 'event', title: 'ひな祭り限定メニュー', desc: '桜餅風味のパンや三色パンが登場。' },
        '2026-03-15': { type: 'anniversary', title: '開店3周年記念日', desc: '感謝を込めて全品10%OFF！ノベルティもプレゼント。' },
        '2026-03-20': { type: 'new-product', title: '春の新作パン発売', desc: '桜あんぱん、よもぎパンなど春らしいラインナップ。' },
        '2026-03-21': { type: 'event', title: '春分の日 マルシェ出店', desc: '代官山マルシェに出店します。' },
        
        // 2026年4月
        '2026-04-01': { type: 'new-product', title: '新年度限定セット', desc: '新生活応援！朝食にぴったりのパンセット。' },
        '2026-04-10': { type: 'event', title: 'キッズパン教室', desc: 'お子様向けのパン作り体験。親子でご参加OK。', reservation: true },
        '2026-04-29': { type: 'event', title: 'GW特別営業開始', desc: 'ゴールデンウィーク中は休まず営業！' },
        
        // 2026年5月
        '2026-05-05': { type: 'event', title: 'こどもの日 限定イベント', desc: 'お子様にミニパンプレゼント！' },
        '2026-05-10': { type: 'anniversary', title: '母の日スペシャル', desc: 'カーネーション型パンを限定販売。' },
        '2026-05-15': { type: 'new-product', title: '初夏のフルーツパン', desc: 'メロンパン、マンゴークリームパンなど。' },
        
        // 2026年6月
        '2026-06-01': { type: 'new-product', title: '梅雨限定 しっとりパン', desc: '湿気に負けないしっとり食感のパンシリーズ。' },
        '2026-06-15': { type: 'event', title: '父の日イベント', desc: 'お父さんへのギフトセットをご用意。' },
        '2026-06-21': { type: 'event', title: '夏至祭り', desc: '一年で一番長い日を祝う特別メニュー。', reservation: true }
    };
    
    // 木曜日の定休日を自動生成
    function getThursdays(year, month) {
        const thursdays = [];
        const date = new Date(year, month, 1);
        while (date.getMonth() === month) {
            if (date.getDay() === 4) { // 木曜日
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                thursdays.push(dateStr);
            }
            date.setDate(date.getDate() + 1);
        }
        return thursdays;
    }
    
    // イベントタイプ取得
    function getEventType(dateStr, closedDays) {
        if (closedDays.includes(dateStr)) return 'closed';
        if (eventDetails[dateStr]) return eventDetails[dateStr].type;
        return null;
    }
    
    // 当月のイベント詳細を表示
    function renderEvents(year, month) {
        if (!eventsList) return;
        
        const closedDays = getThursdays(year, month);
        const monthEvents = [];
        
        // 当月のイベントを収集
        const lastDay = new Date(year, month + 1, 0).getDate();
        for (let day = 1; day <= lastDay; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            if (eventDetails[dateStr]) {
                monthEvents.push({
                    day: day,
                    ...eventDetails[dateStr]
                });
            }
        }
        
        // HTML生成
        if (monthEvents.length === 0) {
            eventsList.innerHTML = '<li class="no-events">今月の特別なお知らせはありません</li>';
        } else {
            eventsList.innerHTML = monthEvents.map(evt => `
                <li class="event-item ${evt.type}">
                    <span class="event-date">${evt.day}日</span>
                    <span class="event-dot ${evt.type}"></span>
                    <div class="event-info">
                        <span class="event-title">${evt.title}</span>
                        <span class="event-desc">${evt.desc}</span>
                    </div>
                    ${evt.reservation ? '<button class="event-reserve-btn" data-reserved="false">予約</button>' : ''}
                </li>
            `).join('');
            
            // 予約ボタンのクリックイベント
            eventsList.querySelectorAll('.event-reserve-btn').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (this.dataset.reserved === 'false') {
                        this.dataset.reserved = 'true';
                        this.textContent = '予約済';
                        this.classList.add('reserved');
                    }
                });
            });
        }
    }
    
    function renderCalendar(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        
        // 月表示
        const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        monthYearDisplay.textContent = `${year}年 ${monthNames[month]}`;
        
        // 木曜日の定休日を取得
        const closedDays = getThursdays(year, month);
        
        // 月の最初の日と最後の日
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        // 前月の日を埋める
        const startDayOfWeek = firstDay.getDay();
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        
        let html = '';
        
        // 前月の日
        for (let i = startDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            html += `<div class="calendar-day other-month">${day}</div>`;
        }
        
        // 今月の日
        const today = new Date();
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayOfWeek = new Date(year, month, day).getDay();
            
            let classes = ['calendar-day'];
            
            // 今日
            if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                classes.push('today');
            }
            
            // 曜日の色
            if (dayOfWeek === 0) classes.push('sunday');
            if (dayOfWeek === 6) classes.push('saturday');
            
            // イベントチェック
            const eventType = getEventType(dateStr, closedDays);
            if (eventType) {
                classes.push(eventType);
            }
            
            html += `<div class="${classes.join(' ')}">${day}</div>`;
        }
        
        // 次月の日を埋める（6行になるように）
        const totalCells = startDayOfWeek + lastDay.getDate();
        const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let i = 1; i <= remainingCells; i++) {
            html += `<div class="calendar-day other-month">${i}</div>`;
        }
        
        calendarDays.innerHTML = html;
        
        // イベント詳細を表示
        renderEvents(year, month);
    }
    
    // 前月・次月ボタン
    prevBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });
    
    nextBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });
    
    // 初期表示
    renderCalendar(currentDate);
});
