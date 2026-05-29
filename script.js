const LANG_COLORS = {
  JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5',
  Java:'#b07219', 'C++':'#f34b7d', C:'#555555', Go:'#00ADD8',
  Rust:'#dea584', Ruby:'#701516', Swift:'#F05138', Kotlin:'#A97BFF',
  PHP:'#4F5D95', CSS:'#563d7c', HTML:'#e34c26', Shell:'#89e051',
  Vue:'#41b883', Dart:'#00B4AB', 'C#':'#178600', Scala:'#c22d40',
};
 
function fmt(n) {
  if (!n) return '0';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return n.toString();
}
 
function show(id) {
  ['empty','loading','error','result'].forEach(s => {
    document.getElementById(s).style.display = s === id ? (id==='result'?'block':'flex') : 'none';
  });
  if (id === 'result') document.getElementById('result').style.display = 'block';
}
 
async function searchUser(username) {
  if (!username.trim()) return;
  show('loading');
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=stars&per_page=6`)
    ]);
 
    if (!userRes.ok) {
      document.getElementById('errMsg').textContent =
        userRes.status === 404 ? 'This username does not exist. Please check and try again.'
        : `GitHub API error: ${userRes.status}`;
      show('error'); return;
    }
 
    const user = await userRes.json();
    const repos = reposRes.ok ? await reposRes.json() : [];
 
    // Profile
    document.getElementById('avatar').src = user.avatar_url;
    document.getElementById('fullName').textContent = user.name || user.login;
    document.getElementById('loginName').textContent = '@' + user.login;
    document.getElementById('bio').textContent = user.bio || 'No bio available.';
    document.getElementById('repoCount').textContent = fmt(user.public_repos);
    document.getElementById('followerCount').textContent = fmt(user.followers);
    document.getElementById('followingCount').textContent = fmt(user.following);
    document.getElementById('gistCount').textContent = fmt(user.public_gists);
    document.getElementById('ghLink').href = user.html_url;
 
    // Meta
    const meta = document.getElementById('metaList');
    meta.innerHTML = '';
    const mItems = [
      user.location && { icon:'ti-map-pin', text: user.location },
      user.company  && { icon:'ti-building', text: user.company.replace(/^@/,'') },
      user.blog     && { icon:'ti-world', text: user.blog, link: user.blog.startsWith('http') ? user.blog : 'https://'+user.blog },
      user.twitter_username && { icon:'ti-brand-twitter', text:'@'+user.twitter_username, link:'https://twitter.com/'+user.twitter_username },
      { icon:'ti-calendar', text: 'Joined ' + new Date(user.created_at).getFullYear() },
    ].filter(Boolean);
    mItems.forEach(m => {
      const d = document.createElement('div');
      d.className = 'meta-item';
      d.innerHTML = `<i class="ti ${m.icon}"></i>${m.link ? `<a href="${m.link}" target="_blank" rel="noopener">${m.text}</a>` : m.text}`;
      meta.appendChild(d);
    });
 
    // Repos
    const repoList = document.getElementById('repoList');
    repoList.innerHTML = '';
    if (repos.length === 0) {
      repoList.innerHTML = '<p style="font-size:12px;color:#ffffff55">No public repositories found.</p>';
    } else {
      repos.slice(0,5).forEach(r => {
        const langColor = LANG_COLORS[r.language] || '#8b949e';
        repoList.innerHTML += `
          <div class="repo-item">
            <div class="ri-icon"><i class="ti ti-code"></i></div>
            <div class="ri-body">
              <div class="ri-name"><a href="${r.html_url}" target="_blank" rel="noopener">${r.name}</a></div>
              <div class="ri-desc">${r.description || 'No description available.'}</div>
              <div class="ri-foot">
                ${r.language ? `<div class="ri-tag"><span class="lang-pip" style="background:${langColor}"></span>${r.language}</div>` : ''}
                <div class="ri-tag"><i class="ti ti-star"></i>${fmt(r.stargazers_count)}</div>
                <div class="ri-tag"><i class="ti ti-git-fork"></i>${fmt(r.forks_count)}</div>
              </div>
            </div>
          </div>`;
      });
    }
 
    // Languages from repos
    const langMap = {};
    repos.forEach(r => { if (r.language) langMap[r.language] = (langMap[r.language]||0) + 1; });
    const langBars = document.getElementById('langBars');
    langBars.innerHTML = '';
    const sorted = Object.entries(langMap).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const total = sorted.reduce((s,[,v])=>s+v,0);
    if (sorted.length === 0) {
      langBars.innerHTML = '<p style="font-size:12px;color:#ffffff55">No language data found.</p>';
    } else {
      sorted.forEach(([lang, cnt]) => {
        const pct = Math.round(cnt / total * 100);
        const color = LANG_COLORS[lang] || '#a78bfa';
        langBars.innerHTML += `
          <div class="lang-row">
            <div class="lang-name-l" title="${lang}">${lang}</div>
            <div class="lang-track"><div class="lang-fill" style="width:${pct}%;background:${color}"></div></div>
            <div class="lang-pct">${pct}%</div>
          </div>`;
      });
    }
 
    // Heatmap (simulated)
    const heat = document.getElementById('heatGrid');
    heat.innerHTML = '';
    const hCols = ['#1e1b4b','#3730a3','#4f46e5','#818cf8','#c4b5fd'];
    for (let i = 0; i < 104; i++) {
      const b = document.createElement('div');
      b.className = 'hbox';
      const r = Math.random();
      b.style.background = r<0.4?hCols[0]:r<0.6?hCols[1]:r<0.75?hCols[2]:r<0.9?hCols[3]:hCols[4];
      heat.appendChild(b);
    }
 
    show('result');
  } catch(e) {
    document.getElementById('errMsg').textContent = 'Network error. Please check your internet connection.';
    show('error');
  }
}
 
function quickSearch(name) {
  document.getElementById('searchInput').value = name;
  searchUser(name);
}
 
document.getElementById('searchBtn').addEventListener('click', () => {
  searchUser(document.getElementById('searchInput').value.trim());
});
 
document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchUser(e.target.value.trim());
});