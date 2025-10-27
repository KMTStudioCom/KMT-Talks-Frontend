import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "關於我們",
  description: "了解 KMT Talks 的使命和願景，我們致力於提供優質的教育資源。",
};

export default function Page() {
  return (
    <div className="prose container mx-auto">
      <h1>關於</h1>
      <p>
        歡迎來到「
        <span className="font-logo">KMT Talks</span>
        」。我們致力於提供優質的教育資源，旨在讓知識無界限地傳播。
      </p>
      <p>
        我們深信教育是改變生活、開拓視野的關鍵。因此，我們全心投入於創造一個開放、友善的學習平台，讓每個人都有機會接觸到高品質的教育內容。
      </p>
      <p>
        無論您是學生、專業人士，還是終身學習者，我們都希望能為您提供有價值的學習體驗。透過我們精心製作的課程和資源，我們期待能夠激發您的學習熱情，助您實現個人成長和職業發展的目標。
      </p>
    </div>
  );
}
