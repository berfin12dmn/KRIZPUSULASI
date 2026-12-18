
let analysisHistory = JSON.parse(
    localStorage.getItem("krizpusulaHistory") || "[]"
);

let lastResponse = "";

function analyzeComment() {

    const input = document.getElementById("commentInput");
    const originalComment = input.value.trim();
    const comment = originalComment.toLocaleLowerCase("tr-TR");

    if (comment.length < 5) {
        alert("Lütfen analiz etmek için geçerli bir yorum girin.");
        return;
    }

    const negativeWords = [
        "kötü", "bozuk", "rezalet", "berbat",
        "şikayet", "şikâyet", "mağdur", "ulaşamıyorum",
        "gelmedi", "gecikti", "kandır", "aldat",
        "dolandır", "asla", "iade", "sorun",
        "problem", "hatalı", "pişman", "memnun değilim",
        "çalışmıyor", "kırık", "yanlış"
    ];

    const positiveWords = [
        "harika", "güzel", "mükemmel", "teşekkür",
        "başarılı", "memnun", "kaliteli", "tavsiye",
        "beğendim", "hızlı", "mutluyum"
    ];

    const highRiskWords = [
        "dolandır", "kandır", "aldat",
        "rezalet", "her yerde paylaşacağım",
        "mahkemeye", "şikayet edeceğim",
        "şikâyet edeceğim", "asla alışveriş yapmam",
        "boykot"
    ];

    let negativeCount = 0;
    let positiveCount = 0;
    let highRiskCount = 0;

    negativeWords.forEach(word => {
        if (comment.includes(word)) negativeCount++;
    });

    positiveWords.forEach(word => {
        if (comment.includes(word)) positiveCount++;
    });

    highRiskWords.forEach(word => {
        if (comment.includes(word)) highRiskCount++;
    });

    let sentiment = "Nötr";
    let riskScore = 10;

    if (negativeCount > positiveCount) {
        sentiment = "Olumsuz";
        riskScore = 30 + negativeCount * 10;
    } else if (positiveCount > negativeCount) {
        sentiment = "Olumlu";
        riskScore = 5;
    }

    riskScore += highRiskCount * 20;
    riskScore = Math.min(riskScore, 100);

    if (negativeCount > 0 && positiveCount > 0) {
        riskScore = Math.min(riskScore + 5, 100);
    }

    let risk = "Düşük";

    if (riskScore >= 70) {
        risk = "Yüksek";
    } else if (riskScore >= 35) {
        risk = "Orta";
    }

    let category = "Genel Geri Bildirim";

    if (
        comment.includes("kargo") ||
        comment.includes("teslimat") ||
        comment.includes("gelmedi") ||
        comment.includes("gecikti")
    ) {
        category = "Teslimat Şikâyeti";
    } else if (
        comment.includes("bozuk") ||
        comment.includes("ürün") ||
        comment.includes("kalite") ||
        comment.includes("kırık")
    ) {
        category = "Ürün Şikâyeti";
    } else if (
        comment.includes("müşteri hizmetleri") ||
        comment.includes("ulaşamıyorum") ||
        comment.includes("iletişim")
    ) {
        category = "Müşteri Hizmetleri";
    } else if (
        comment.includes("dolandır") ||
        comment.includes("kandır") ||
        comment.includes("aldat") ||
        comment.includes("boykot")
    ) {
        category = "İtibar Riski";
    }

    let response;

    if (risk === "Yüksek") {
        response =
            "Yaşadığınız olumsuz deneyim için içtenlikle üzgünüz. " +
            "Geri bildiriminizi önemsiyoruz. Konunun detaylı şekilde " +
            "incelenmesi için ilgili ekibimizle paylaşacağız. " +
            "Çözüm sunabilmemiz adına bizimle özel mesaj yoluyla " +
            "iletişime geçmenizi rica ederiz.";
    } else if (sentiment === "Olumsuz") {
        response =
            "Geri bildiriminiz için teşekkür ederiz. Yaşadığınız " +
            "olumsuzluk için üzgünüz. Sorununuzu çözebilmek için " +
            "bizimle özel mesaj yoluyla iletişime geçmenizi rica ederiz.";
    } else if (sentiment === "Olumlu") {
        response =
            "Güzel geri bildiriminiz için çok teşekkür ederiz. " +
            "Memnuniyetiniz bizim için çok değerli.";
    } else {
        response =
            "Görüşünüzü bizimle paylaştığınız için teşekkür ederiz. " +
            "Geri bildiriminizi dikkate alıyoruz.";
    }

    lastResponse = response;

    showResult(
        sentiment,
        risk,
        riskScore,
        category,
        response,
        originalComment
    );

    input.value = "";
}

function showResult(sentiment, risk, score, category, response, comment) {

    document.getElementById("result").classList.remove("hidden");

    document.getElementById("sentimentResult").textContent = sentiment;
    document.getElementById("riskResult").textContent = risk;
    document.getElementById("scoreResult").textContent = score + "/100";
    document.getElementById("categoryResult").textContent = category;
    document.getElementById("responseResult").textContent = response;

    const bar = document.getElementById("riskBar");

    bar.style.width = score + "%";
    bar.style.background =
        score >= 70 ? "#e05252" :
        score >= 35 ? "#e9a23b" : "#25af92";

    const alertBox = document.getElementById("crisisAlert");

    if (risk === "Yüksek") {
        alertBox.classList.remove("hidden");
    } else {
        alertBox.classList.add("hidden");
    }

    const item = {
        comment: comment,
        sentiment: sentiment,
        risk: risk,
        score: score,
        category: category,
        date: new Date().toLocaleString("tr-TR")
    };

    analysisHistory.unshift(item);

    saveHistory();
    updateDashboard();
    updateHistory();

    document.getElementById("result").scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

function saveHistory() {
    localStorage.setItem(
        "krizpusulaHistory",
        JSON.stringify(analysisHistory)
    );
}

function updateDashboard() {

    const total = analysisHistory.length;

    const positive = analysisHistory.filter(
        item => item.sentiment === "Olumlu"
    ).length;

    const negative = analysisHistory.filter(
        item => item.sentiment === "Olumsuz"
    ).length;

    const neutral = analysisHistory.filter(
        item => item.sentiment === "Nötr"
    ).length;

    const highRisk = analysisHistory.filter(
        item => item.risk === "Yüksek"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("highRiskCount").textContent = highRisk;
    document.getElementById("negativeCount").textContent = negative;

    const positivePercent = total ? Math.round(positive / total * 100) : 0;
    const negativePercent = total ? Math.round(negative / total * 100) : 0;
    const neutralPercent = total ? Math.round(neutral / total * 100) : 0;

    document.getElementById("positiveBar").style.width = positivePercent + "%";
    document.getElementById("negativeBar").style.width = negativePercent + "%";
    document.getElementById("neutralBar").style.width = neutralPercent + "%";

    document.getElementById("positivePercent").textContent = positivePercent + "%";
    document.getElementById("negativePercent").textContent = negativePercent + "%";
    document.getElementById("neutralPercent").textContent = neutralPercent + "%";

    updateCategories();
}

function updateCategories() {

    const categoryStats = document.getElementById("categoryStats");
    categoryStats.innerHTML = "";

    if (analysisHistory.length === 0) {
        categoryStats.innerHTML =
            '<p class="empty">Henüz kategori verisi bulunmuyor.</p>';
        return;
    }

    const counts = {};

    analysisHistory.forEach(item => {
        counts[item.category] = (counts[item.category] || 0) + 1;
    });

    const sortedCategories = Object.entries(counts)
        .sort((a, b) => b[1] - a[1]);

    sortedCategories.forEach(([category, count]) => {

        const percentage = Math.round(
            count / analysisHistory.length * 100
        );

        const item = document.createElement("div");
        item.className = "category-item";

        const info = document.createElement("div");
        info.className = "category-info";

        const name = document.createElement("span");
        name.textContent = category;

        const amount = document.createElement("strong");
        amount.textContent = count + " yorum";

        info.appendChild(name);
        info.appendChild(amount);

        const track = document.createElement("div");
        track.className = "chart-track";

        const fill = document.createElement("div");
        fill.className = "chart-fill positive-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);
        item.appendChild(info);
        item.appendChild(track);

        categoryStats.appendChild(item);
    });
}

function updateHistory() {

    const historyList = document.getElementById("historyList");
    historyList.innerHTML = "";

    if (analysisHistory.length === 0) {
        historyList.innerHTML =
            '<p class="empty">Henüz analiz edilmiş yorum bulunmuyor.</p>';
        return;
    }

    analysisHistory.forEach(item => {

        const div = document.createElement("div");
        div.className = "history-item";

        const comment = document.createElement("p");
        comment.textContent = item.comment;

        const details = document.createElement("small");

        details.textContent =
            "Duygu: " + item.sentiment +
            " | Risk: " + item.risk +
            " | Puan: " + item.score + "/100" +
            " | Kategori: " + item.category +
            " | Tarih: " + (item.date || "-");

        div.appendChild(comment);
        div.appendChild(details);

        historyList.appendChild(div);
    });
}

function copyResponse() {

    if (!lastResponse) return;

    navigator.clipboard.writeText(lastResponse)
        .then(() => alert("Yanıt başarıyla kopyalandı."))
        .catch(() => alert("Kopyalama başarısız oldu."));
}

function clearHistory() {

    if (!confirm("Tüm analiz geçmişini silmek istiyor musunuz?")) {
        return;
    }

    analysisHistory = [];

    saveHistory();
    updateDashboard();
    updateHistory();

    document.getElementById("result").classList.add("hidden");
}

function downloadReport() {

    if (analysisHistory.length === 0) {
        alert("PDF raporu oluşturmak için önce en az bir yorum analiz edin.");
        return;
    }

    window.print();
}

updateDashboard();
updateHistory();
