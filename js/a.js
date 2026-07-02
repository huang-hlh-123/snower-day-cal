// 动态插入 Google Analytics gtag.js
(function () {


  const adsScript = document.createElement('script');
  adsScript.async = true;
  adsScript.src =
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3281456843645654';

  adsScript.crossOrigin = 'anonymous';

  document.head.appendChild(adsScript);

  // 初始化 adsbygoogle 全局对象
  window.adsbygoogle = window.adsbygoogle || [];
  

  // 插入 gtag.js 脚本
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-2PG2RNZPVC';
  document.head.appendChild(script);

  // 插入初始化代码
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-2PG2RNZPVC');
})();
