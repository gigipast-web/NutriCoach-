import { Language } from './translations.ts';

export interface PlayBillingDict {
  payWithGooglePlay: (price: string) => string;
  startTrialWithGooglePlay: string;
  googlePlaySecureShort: string;
  googlePlayTrustLeft: string;
  googlePlayTrustRight: string;
  googlePlayProcessing: string;
  googlePlayCancelled: string;
  googlePlayRestoreBtn: string;
  googlePlayRestoring: string;
  googlePlayRestoreSuccess: string;
  googlePlayRestoreNone: string;
  googlePlayVerifyPending: string;
  googlePlayManageBtn: string;
  googlePlayCancelNote: string;
  googlePlayActiveNote: string;
  googlePlaySubPortalReady: string;
  googlePlayOpenPlayStoreBtn: string;
  googlePlayUnavailableInApp: string;
}

const PLAY_FR: PlayBillingDict = {
  payWithGooglePlay: (p) => `Payer avec Google Play (${p})`,
  startTrialWithGooglePlay: "S'abonner via Google Play",
  googlePlaySecureShort: 'Paiement sécurisé Google Play • Résiliation depuis Play Store',
  googlePlayTrustLeft: 'Facturation Google Play',
  googlePlayTrustRight: 'Compte synchronisé',
  googlePlayProcessing: 'Connexion à Google Play Billing...',
  googlePlayCancelled: 'Paiement Google Play annulé.',
  googlePlayRestoreBtn: 'Restaurer un achat Google Play',
  googlePlayRestoring: 'Vérification des achats Google Play...',
  googlePlayRestoreSuccess: 'Abonnement Google Play restauré et activé !',
  googlePlayRestoreNone: 'Aucun abonnement Google Play actif détecté sur ce compte.',
  googlePlayVerifyPending:
    'Achat enregistré. La vérification serveur Google Play nécessite le compte de service et les produits configurés dans Play Console.',
  googlePlayManageBtn: 'Gérer / Résilier sur Google Play',
  googlePlayCancelNote:
    'Votre abonnement est géré par Google Play. Vous pouvez le modifier ou l’annuler à tout moment depuis vos abonnements Google Play Store.',
  googlePlayActiveNote: 'Abonnement Google Play actif • Renouvellement géré dans le Play Store',
  googlePlaySubPortalReady: 'Page des abonnements Google Play prête :',
  googlePlayOpenPlayStoreBtn: 'Ouvrir Google Play Abonnements',
  googlePlayUnavailableInApp:
    'Google Play Billing n’est pas encore actif sur cette installation Android. Fermez la barre Chrome si elle apparaît (désinstallez puis réinstallez depuis le Play Store) et vérifiez que Google Play Billing est activé dans votre package Android.',
};

const PLAY_EN: PlayBillingDict = {
  payWithGooglePlay: (p) => `Pay with Google Play (${p})`,
  startTrialWithGooglePlay: 'Subscribe via Google Play',
  googlePlaySecureShort: 'Secured by Google Play • Cancel anytime in Play Store',
  googlePlayTrustLeft: 'Google Play Billing',
  googlePlayTrustRight: 'Synced account',
  googlePlayProcessing: 'Connecting to Google Play Billing...',
  googlePlayCancelled: 'Google Play checkout cancelled.',
  googlePlayRestoreBtn: 'Restore Google Play purchase',
  googlePlayRestoring: 'Checking Google Play purchases...',
  googlePlayRestoreSuccess: 'Google Play subscription restored and activated!',
  googlePlayRestoreNone: 'No active Google Play subscription found on this account.',
  googlePlayVerifyPending:
    'Purchase received. Server verification requires your Google Play service account and active product IDs in Play Console.',
  googlePlayManageBtn: 'Manage / Cancel on Google Play',
  googlePlayCancelNote:
    'Your subscription is billed by Google Play. You can modify or cancel it anytime in Google Play Store Subscriptions.',
  googlePlayActiveNote: 'Active Google Play subscription • Managed in Play Store',
  googlePlaySubPortalReady: 'Google Play subscriptions page ready:',
  googlePlayOpenPlayStoreBtn: 'Open Google Play Subscriptions',
  googlePlayUnavailableInApp:
    'Google Play Billing is not active on this Android install yet. Make sure the Chrome address bar is gone (reinstall from Google Play if needed) and Google Play Billing is enabled in your Android app bundle.',
};

const PLAY_ES: PlayBillingDict = {
  payWithGooglePlay: (p) => `Pagar con Google Play (${p})`,
  startTrialWithGooglePlay: 'Suscribirse con Google Play',
  googlePlaySecureShort: 'Pago seguro con Google Play • Cancela en Play Store',
  googlePlayTrustLeft: 'Facturación Google Play',
  googlePlayTrustRight: 'Cuenta sincronizada',
  googlePlayProcessing: 'Conectando con Google Play Billing...',
  googlePlayCancelled: 'Pago en Google Play cancelado.',
  googlePlayRestoreBtn: 'Restaurar compra de Google Play',
  googlePlayRestoring: 'Comprobando compras de Google Play...',
  googlePlayRestoreSuccess: '¡Suscripción de Google Play restaurada y activada!',
  googlePlayRestoreNone: 'No se encontró ninguna suscripción activa de Google Play.',
  googlePlayVerifyPending:
    'Compra registrada. La verificación del servidor requiere configurar la cuenta de servicio y los SKU en Play Console.',
  googlePlayManageBtn: 'Gestionar / Cancelar en Google Play',
  googlePlayCancelNote:
    'Tu suscripción se gestiona mediante Google Play. Puedes modificarla o cancelarla en Google Play Store.',
  googlePlayActiveNote: 'Suscripción de Google Play activa • Gestionada en Play Store',
  googlePlaySubPortalReady: 'Página de suscripciones de Google Play lista:',
  googlePlayOpenPlayStoreBtn: 'Abrir suscripciones de Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing aún no está activo en esta instalación Android. Asegúrate de que no aparezca la barra de Chrome (reinstala desde Play Store si hace falta) y de habilitar Google Play Billing en tu paquete Android.',
};

const PLAY_DE: PlayBillingDict = {
  payWithGooglePlay: (p) => `Mit Google Play zahlen (${p})`,
  startTrialWithGooglePlay: 'Über Google Play abonnieren',
  googlePlaySecureShort: 'Sichere Google Play-Zahlung • Kündigung im Play Store',
  googlePlayTrustLeft: 'Google Play Billing',
  googlePlayTrustRight: 'Synchronisiertes Konto',
  googlePlayProcessing: 'Verbindung zu Google Play Billing...',
  googlePlayCancelled: 'Google Play-Zahlung abgebrochen.',
  googlePlayRestoreBtn: 'Google Play-Kauf wiederherstellen',
  googlePlayRestoring: 'Google Play-Käufe werden geprüft...',
  googlePlayRestoreSuccess: 'Google Play-Abo wiederhergestellt und aktiviert!',
  googlePlayRestoreNone: 'Kein aktives Google Play-Abo für dieses Konto gefunden.',
  googlePlayVerifyPending:
    'Kauf erfasst. Für die Serverprüfung müssen Service-Konto und Produkt-IDs in der Play Console eingerichtet sein.',
  googlePlayManageBtn: 'Bei Google Play verwalten / kündigen',
  googlePlayCancelNote:
    'Ihr Abonnement wird über Google Play verwaltet und kann jederzeit im Google Play Store gekündigt werden.',
  googlePlayActiveNote: 'Aktives Google Play-Abo • Verwaltung im Play Store',
  googlePlaySubPortalReady: 'Google Play-Aboseite bereit:',
  googlePlayOpenPlayStoreBtn: 'Google Play-Abos öffnen',
  googlePlayUnavailableInApp:
    'Google Play Billing ist bei dieser Android-Installation noch nicht aktiv. Stellen Sie sicher, dass keine Chrome-Leiste angezeigt wird und Google Play Billing im Android-App-Paket aktiviert ist.',
};

const PLAY_IT: PlayBillingDict = {
  payWithGooglePlay: (p) => `Paga con Google Play (${p})`,
  startTrialWithGooglePlay: 'Abbonati con Google Play',
  googlePlaySecureShort: 'Pagamento sicuro Google Play • Annulla dal Play Store',
  googlePlayTrustLeft: 'Fatturazione Google Play',
  googlePlayTrustRight: 'Account sincronizzato',
  googlePlayProcessing: 'Connessione a Google Play Billing...',
  googlePlayCancelled: 'Pagamento Google Play annullato.',
  googlePlayRestoreBtn: 'Ripristina acquisto Google Play',
  googlePlayRestoring: 'Verifica acquisti Google Play...',
  googlePlayRestoreSuccess: 'Abbonamento Google Play ripristinato e attivato!',
  googlePlayRestoreNone: 'Nessun abbonamento Google Play attivo trovato.',
  googlePlayVerifyPending:
    'Acquisto registrato. La verifica lato server richiede l’account di servizio e gli ID prodotto nella Play Console.',
  googlePlayManageBtn: 'Gestisci / Annulla su Google Play',
  googlePlayCancelNote:
    'Il tuo abbonamento è gestito da Google Play. Puoi modificarlo o annullarlo nel Google Play Store.',
  googlePlayActiveNote: 'Abbonamento Google Play attivo • Gestito nel Play Store',
  googlePlaySubPortalReady: 'Pagina abbonamenti Google Play pronta:',
  googlePlayOpenPlayStoreBtn: 'Apri abbonamenti Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing non è ancora attivo su questa installazione Android. Assicurati che la barra di Chrome non sia visibile e che Google Play Billing sia abilitato nel pacchetto Android.',
};

const PLAY_PT: PlayBillingDict = {
  payWithGooglePlay: (p) => `Pagar com Google Play (${p})`,
  startTrialWithGooglePlay: 'Subscrever com Google Play',
  googlePlaySecureShort: 'Pagamento seguro Google Play • Cancele na Play Store',
  googlePlayTrustLeft: 'Faturação Google Play',
  googlePlayTrustRight: 'Conta sincronizada',
  googlePlayProcessing: 'A ligar ao Google Play Billing...',
  googlePlayCancelled: 'Pagamento Google Play cancelado.',
  googlePlayRestoreBtn: 'Restaurar compra Google Play',
  googlePlayRestoring: 'A verificar compras Google Play...',
  googlePlayRestoreSuccess: 'Subscrição Google Play restaurada e ativada!',
  googlePlayRestoreNone: 'Nenhuma subscrição Google Play ativa encontrada.',
  googlePlayVerifyPending:
    'Compra registada. A verificação no servidor requer a conta de serviço e os IDs de produto na Play Console.',
  googlePlayManageBtn: 'Gerir / Cancelar no Google Play',
  googlePlayCancelNote:
    'A sua subscrição é gerida pelo Google Play. Pode alterar ou cancelar na Google Play Store.',
  googlePlayActiveNote: 'Subscrição Google Play ativa • Gerida na Play Store',
  googlePlaySubPortalReady: 'Página de subscrições Google Play pronta:',
  googlePlayOpenPlayStoreBtn: 'Abrir subscrições Google Play',
  googlePlayUnavailableInApp:
    'O Google Play Billing ainda não está ativo nesta instalação Android. Certifique-se de que a barra do Chrome não aparece e de que o Google Play Billing está ativado no pacote Android.',
};

const PLAY_NL: PlayBillingDict = {
  payWithGooglePlay: (p) => `Betalen met Google Play (${p})`,
  startTrialWithGooglePlay: 'Abonneren via Google Play',
  googlePlaySecureShort: 'Veilig via Google Play • Opzeggen via Play Store',
  googlePlayTrustLeft: 'Google Play Billing',
  googlePlayTrustRight: 'Gesynchroniseerd account',
  googlePlayProcessing: 'Verbinden met Google Play Billing...',
  googlePlayCancelled: 'Google Play-betaling geannuleerd.',
  googlePlayRestoreBtn: 'Google Play-aankoop herstellen',
  googlePlayRestoring: 'Google Play-aankopen controleren...',
  googlePlayRestoreSuccess: 'Google Play-abonnement hersteld en geactiveerd!',
  googlePlayRestoreNone: 'Geen actief Google Play-abonnement gevonden.',
  googlePlayVerifyPending:
    'Aankoop ontvangen. Serververificatie vereist een serviceaccount en product-ID’s in de Play Console.',
  googlePlayManageBtn: 'Beheren / Opzeggen op Google Play',
  googlePlayCancelNote:
    'Je abonnement loopt via Google Play en kan altijd worden gewijzigd of opgezegd in de Play Store.',
  googlePlayActiveNote: 'Actief Google Play-abonnement • Beheerd in Play Store',
  googlePlaySubPortalReady: 'Google Play-abonnementspagina gereed:',
  googlePlayOpenPlayStoreBtn: 'Google Play-abonnementen openen',
  googlePlayUnavailableInApp:
    'Google Play Billing is nog niet actief op deze Android-installatie. Controleer of de Chrome-balk verdwenen is en of Google Play Billing in je Android-pakket is ingeschakeld.',
};

const PLAY_PL: PlayBillingDict = {
  payWithGooglePlay: (p) => `Zapłać przez Google Play (${p})`,
  startTrialWithGooglePlay: 'Subskrybuj przez Google Play',
  googlePlaySecureShort: 'Bezpiecznie z Google Play • Anuluj w Sklepie Play',
  googlePlayTrustLeft: 'Rozliczenia Google Play',
  googlePlayTrustRight: 'Zsynchronizowane konto',
  googlePlayProcessing: 'Łączenie z Google Play Billing...',
  googlePlayCancelled: 'Płatność Google Play anulowana.',
  googlePlayRestoreBtn: 'Przywróć zakup Google Play',
  googlePlayRestoring: 'Sprawdzanie zakupów Google Play...',
  googlePlayRestoreSuccess: 'Subskrypcja Google Play przywrócona i aktywowana!',
  googlePlayRestoreNone: 'Nie znaleziono aktywnej subskrypcji Google Play.',
  googlePlayVerifyPending:
    'Zakup zarejestrowany. Weryfikacja serwera wymaga konta usługi i ID produktów w Play Console.',
  googlePlayManageBtn: 'Zarządzaj / Anuluj w Google Play',
  googlePlayCancelNote:
    'Subskrypcją zarządza Google Play. Możesz ją zmienić lub anulować w Sklepie Google Play.',
  googlePlayActiveNote: 'Aktywna subskrypcja Google Play • Zarządzana w Sklepie Play',
  googlePlaySubPortalReady: 'Strona subskrypcji Google Play gotowa:',
  googlePlayOpenPlayStoreBtn: 'Otwórz subskrypcje Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing nie jest jeszcze aktywne na tej instalacji Androida. Upewnij się, że pasek Chrome zniknął i że Google Play Billing jest włączone w paczce Androida.',
};

const PLAY_NO: PlayBillingDict = {
  payWithGooglePlay: (p) => `Betal med Google Play (${p})`,
  startTrialWithGooglePlay: 'Abonner via Google Play',
  googlePlaySecureShort: 'Sikret av Google Play • Avslutt i Play Store',
  googlePlayTrustLeft: 'Google Play-fakturering',
  googlePlayTrustRight: 'Synkronisert konto',
  googlePlayProcessing: 'Kobler til Google Play Billing...',
  googlePlayCancelled: 'Google Play-betaling avbrutt.',
  googlePlayRestoreBtn: 'Gjenopprett Google Play-kjøp',
  googlePlayRestoring: 'Sjekker Google Play-kjøp...',
  googlePlayRestoreSuccess: 'Google Play-abonnement gjenopprettet og aktivert!',
  googlePlayRestoreNone: 'Fant ingen aktive Google Play-abonnementer.',
  googlePlayVerifyPending:
    'Kjøp registrert. Serververifisering krever tjenestekonto og produkt-ID-er i Play Console.',
  googlePlayManageBtn: 'Administrer / Avslutt på Google Play',
  googlePlayCancelNote:
    'Abonnementet håndteres av Google Play og kan endres eller avsluttes i Play Store.',
  googlePlayActiveNote: 'Aktivt Google Play-abonnement • Administreres i Play Store',
  googlePlaySubPortalReady: 'Google Play-abonnementsside klar:',
  googlePlayOpenPlayStoreBtn: 'Åpne Google Play-abonnementer',
  googlePlayUnavailableInApp:
    'Google Play Billing er ikke aktiv på denne Android-installasjonen ennå. Kontroller at Chrome-linjen er borte og at Google Play Billing er aktivert i Android-pakken.',
};

const PLAY_SV: PlayBillingDict = {
  payWithGooglePlay: (p) => `Betala med Google Play (${p})`,
  startTrialWithGooglePlay: 'Prenumerera via Google Play',
  googlePlaySecureShort: 'Säkert med Google Play • Avsluta i Play Butik',
  googlePlayTrustLeft: 'Google Play-fakturering',
  googlePlayTrustRight: 'Synkroniserat konto',
  googlePlayProcessing: 'Ansluter till Google Play Billing...',
  googlePlayCancelled: 'Google Play-betalning avbruten.',
  googlePlayRestoreBtn: 'Återställ Google Play-köp',
  googlePlayRestoring: 'Kontrollerar Google Play-köp...',
  googlePlayRestoreSuccess: 'Google Play-prenumeration återställd och aktiverad!',
  googlePlayRestoreNone: 'Ingen aktiv Google Play-prenumeration hittades.',
  googlePlayVerifyPending:
    'Köp registrerat. Serververifiering kräver servicekonto och produkt-ID:n i Play Console.',
  googlePlayManageBtn: 'Hantera / Avsluta på Google Play',
  googlePlayCancelNote:
    'Prenumerationen hanteras av Google Play och kan avslutas när som helst i Play Butik.',
  googlePlayActiveNote: 'Aktiv Google Play-prenumeration • Hanteras i Play Butik',
  googlePlaySubPortalReady: 'Sidan för Google Play-prenumerationer redo:',
  googlePlayOpenPlayStoreBtn: 'Öppna Google Play-prenumerationer',
  googlePlayUnavailableInApp:
    'Google Play Billing är inte aktivt på den här Android-installationen ännu. Kontrollera att Chrome-fältet är borta och att Google Play Billing är aktiverat i Android-paketet.',
};

const PLAY_DA: PlayBillingDict = {
  payWithGooglePlay: (p) => `Betal med Google Play (${p})`,
  startTrialWithGooglePlay: 'Abonner via Google Play',
  googlePlaySecureShort: 'Sikret af Google Play • Opsig i Play Butik',
  googlePlayTrustLeft: 'Google Play-fakturering',
  googlePlayTrustRight: 'Synkroniseret konto',
  googlePlayProcessing: 'Forbinder til Google Play Billing...',
  googlePlayCancelled: 'Google Play-betaling annulleret.',
  googlePlayRestoreBtn: 'Gendan Google Play-køb',
  googlePlayRestoring: 'Kontrollerer Google Play-køb...',
  googlePlayRestoreSuccess: 'Google Play-abonnement gendannet og aktiveret!',
  googlePlayRestoreNone: 'Intet aktivt Google Play-abonnement fundet.',
  googlePlayVerifyPending:
    'Køb modtaget. Serverbekræftelse kræver servicekonto og produkt-ID’er i Play Console.',
  googlePlayManageBtn: 'Administrer / Opsig på Google Play',
  googlePlayCancelNote:
    'Dit abonnement administreres af Google Play og kan opsiges i Google Play Butik.',
  googlePlayActiveNote: 'Aktivt Google Play-abonnement • Administreres i Play Butik',
  googlePlaySubPortalReady: 'Google Play-abonnementsside klar:',
  googlePlayOpenPlayStoreBtn: 'Åbn Google Play-abonnementer',
  googlePlayUnavailableInApp:
    'Google Play Billing er ikke aktivt på denne Android-installation endnu. Sørg for, at Chrome-linjen er væk, og at Google Play Billing er aktiveret i Android-pakken.',
};

const PLAY_FI: PlayBillingDict = {
  payWithGooglePlay: (p) => `Maksa Google Playlla (${p})`,
  startTrialWithGooglePlay: 'Tilaa Google Playn kautta',
  googlePlaySecureShort: 'Suojattu Google Play -maksu • Peruuta Play Kaupassa',
  googlePlayTrustLeft: 'Google Play -laskutus',
  googlePlayTrustRight: 'Synkronoitu tili',
  googlePlayProcessing: 'Yhdistetään Google Play Billingiin...',
  googlePlayCancelled: 'Google Play -maksu peruutettu.',
  googlePlayRestoreBtn: 'Palauta Google Play -ostos',
  googlePlayRestoring: 'Tarkistetaan Google Play -ostoksia...',
  googlePlayRestoreSuccess: 'Google Play -tilaus palautettu ja aktivoitu!',
  googlePlayRestoreNone: 'Aktiivista Google Play -tilausta ei löytynyt.',
  googlePlayVerifyPending:
    'Ostos vastaanotettu. Palvelinvahvistus vaatii palvelutilin ja tuote-ID:t Play Consolessa.',
  googlePlayManageBtn: 'Hallitse / Peruuta Google Playssa',
  googlePlayCancelNote:
    'Google Play hallinnoi tilaustasi. Voit muokata tai peruuttaa sen Play Kaupassa.',
  googlePlayActiveNote: 'Aktiivinen Google Play -tilaus • Hallinta Play Kaupassa',
  googlePlaySubPortalReady: 'Google Play -tilaussivu valmis:',
  googlePlayOpenPlayStoreBtn: 'Avaa Google Play -tilaukset',
  googlePlayUnavailableInApp:
    'Google Play Billing ei ole vielä aktiivinen tässä Android-asennuksessa. Varmista, ettei Chrome-palkkia näy ja että Google Play Billing on käytössä Android-paketissa.',
};

const PLAY_RU: PlayBillingDict = {
  payWithGooglePlay: (p) => `Оплатить через Google Play (${p})`,
  startTrialWithGooglePlay: 'Оформить через Google Play',
  googlePlaySecureShort: 'Безопасная оплата Google Play • Отмена в Play Маркете',
  googlePlayTrustLeft: 'Оплата Google Play',
  googlePlayTrustRight: 'Аккаунт синхронизирован',
  googlePlayProcessing: 'Подключение к Google Play Billing...',
  googlePlayCancelled: 'Оплата в Google Play отменена.',
  googlePlayRestoreBtn: 'Восстановить покупку Google Play',
  googlePlayRestoring: 'Проверка покупок Google Play...',
  googlePlayRestoreSuccess: 'Подписка Google Play восстановлена и активирована!',
  googlePlayRestoreNone: 'Активная подписка Google Play не найдена.',
  googlePlayVerifyPending:
    'Покупка получена. Для проверки на сервере нужен сервисный аккаунт и ID продуктов в Play Console.',
  googlePlayManageBtn: 'Управлять / Отменить в Google Play',
  googlePlayCancelNote:
    'Подписка управляется через Google Play. Вы можете изменить или отменить её в Play Маркете.',
  googlePlayActiveNote: 'Активная подписка Google Play • Управление в Play Маркете',
  googlePlaySubPortalReady: 'Страница подписок Google Play готова:',
  googlePlayOpenPlayStoreBtn: 'Открыть подписки Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing пока не активен в этой установке Android. Убедитесь, что панель Chrome скрыта и в пакете Android включён Google Play Billing.',
};

const PLAY_JA: PlayBillingDict = {
  payWithGooglePlay: (p) => `Google Playで支払う (${p})`,
  startTrialWithGooglePlay: 'Google Playで定期購入',
  googlePlaySecureShort: 'Google Playの安全な決済 • Playストアでいつでも解約可能',
  googlePlayTrustLeft: 'Google Play決済',
  googlePlayTrustRight: 'アカウント同期済み',
  googlePlayProcessing: 'Google Play Billingに接続中...',
  googlePlayCancelled: 'Google Playの決済がキャンセルされました。',
  googlePlayRestoreBtn: 'Google Playの購入を復元',
  googlePlayRestoring: 'Google Playの購入状況を確認中...',
  googlePlayRestoreSuccess: 'Google Playの定期購入を復元・有効化しました！',
  googlePlayRestoreNone: '有効なGoogle Play定期購入が見つかりませんでした。',
  googlePlayVerifyPending:
    '購入を受け付けました。サーバー検証にはPlay Consoleでのサービスアカウントと商品ID設定が必要です。',
  googlePlayManageBtn: 'Google Playで管理・解約',
  googlePlayCancelNote:
    '定期購入はGoogle Playで管理されています。Playストアの定期購入からいつでも変更・解約できます。',
  googlePlayActiveNote: '有効なGoogle Play定期購入 • Playストアで管理',
  googlePlaySubPortalReady: 'Google Play定期購入ページの準備完了：',
  googlePlayOpenPlayStoreBtn: 'Google Play定期購入を開く',
  googlePlayUnavailableInApp:
    'このAndroidインストールではGoogle Play Billingがまだ有効になっていません。Chromeバーが表示されていないことと、AndroidパッケージでGoogle Play Billingが有効であることを確認してください。',
};

const PLAY_ZH: PlayBillingDict = {
  payWithGooglePlay: (p) => `通过 Google Play 支付 (${p})`,
  startTrialWithGooglePlay: '通过 Google Play 订阅',
  googlePlaySecureShort: 'Google Play 安全支付 • 可在 Play 商店随时取消',
  googlePlayTrustLeft: 'Google Play 计费',
  googlePlayTrustRight: '账号已同步',
  googlePlayProcessing: '正在连接 Google Play Billing...',
  googlePlayCancelled: 'Google Play 支付已取消。',
  googlePlayRestoreBtn: '恢复 Google Play 购买',
  googlePlayRestoring: '正在检查 Google Play 购买记录...',
  googlePlayRestoreSuccess: 'Google Play 订阅已恢复并激活！',
  googlePlayRestoreNone: '未找到此账号的有效 Google Play 订阅。',
  googlePlayVerifyPending:
    '已收到购买请求。服务器验证需要在 Play Console 中配置服务账号和商品 ID。',
  googlePlayManageBtn: '在 Google Play 管理 / 取消订阅',
  googlePlayCancelNote:
    '您的订阅由 Google Play 管理，可随时在 Google Play 商店中修改或取消。',
  googlePlayActiveNote: 'Google Play 订阅已生效 • 由 Play 商店管理',
  googlePlaySubPortalReady: 'Google Play 订阅页面已就绪：',
  googlePlayOpenPlayStoreBtn: '打开 Google Play 订阅',
  googlePlayUnavailableInApp:
    '此 Android 安装尚未启用 Google Play Billing。请确认未显示 Chrome 地址栏，并在 Android 安装包中启用了 Google Play Billing。',
};

const PLAY_AR: PlayBillingDict = {
  payWithGooglePlay: (p) => `الدفع عبر Google Play (${p})`,
  startTrialWithGooglePlay: 'اشترك عبر Google Play',
  googlePlaySecureShort: 'دفع آمن عبر Google Play • الإلغاء من متجر Play',
  googlePlayTrustLeft: 'فوترة Google Play',
  googlePlayTrustRight: 'حساب متزامن',
  googlePlayProcessing: 'جارٍ الاتصال بفوترة Google Play...',
  googlePlayCancelled: 'تم إلغاء الدفع عبر Google Play.',
  googlePlayRestoreBtn: 'استعادة مشتريات Google Play',
  googlePlayRestoring: 'جارٍ التحقق من مشتريات Google Play...',
  googlePlayRestoreSuccess: 'تمت استعادة اشتراك Google Play وتفعيله!',
  googlePlayRestoreNone: 'لم يتم العثور على اشتراك Google Play نشط.',
  googlePlayVerifyPending:
    'تم تسجيل الشراء. يتطلب التحقق من الخادم إعداد حساب الخدمة ومعرّفات المنتجات في Play Console.',
  googlePlayManageBtn: 'الإدارة / الإلغاء في Google Play',
  googlePlayCancelNote:
    'تتم إدارة اشتراكك عبر Google Play ويمكنك تعديله أو إلغاؤه في أي وقت من متجر Google Play.',
  googlePlayActiveNote: 'اشتراك Google Play نشط • يُدار عبر متجر Play',
  googlePlaySubPortalReady: 'صفحة اشتراكات Google Play جاهزة:',
  googlePlayOpenPlayStoreBtn: 'فتح اشتراكات Google Play',
  googlePlayUnavailableInApp:
    'خدمة فوترة Google Play غير مفعّلة بعد على هذا التثبيت لنظام Android. تأكد من اختفاء شريط Chrome وتفعيل Google Play Billing في حزمة التطبيق.',
};

const PLAY_TR: PlayBillingDict = {
  payWithGooglePlay: (p) => `Google Play ile öde (${p})`,
  startTrialWithGooglePlay: 'Google Play ile abone ol',
  googlePlaySecureShort: 'Google Play güvencesi • Play Store’dan iptal edilebilir',
  googlePlayTrustLeft: 'Google Play Faturalandırma',
  googlePlayTrustRight: 'Senkronize hesap',
  googlePlayProcessing: 'Google Play Billing’e bağlanılıyor...',
  googlePlayCancelled: 'Google Play ödemesi iptal edildi.',
  googlePlayRestoreBtn: 'Google Play satın alımını geri yükle',
  googlePlayRestoring: 'Google Play satın alımları kontrol ediliyor...',
  googlePlayRestoreSuccess: 'Google Play aboneliği geri yüklendi ve etkinleştirildi!',
  googlePlayRestoreNone: 'Aktif Google Play aboneliği bulunamadı.',
  googlePlayVerifyPending:
    'Satın alma alındı. Sunucu doğrulaması için Play Console’da hizmet hesabı ve ürün kimlikleri gereklidir.',
  googlePlayManageBtn: 'Google Play’de Yönet / İptal Et',
  googlePlayCancelNote:
    'Aboneliğiniz Google Play tarafından yönetilir; Google Play Store üzerinden dilediğiniz zaman iptal edebilirsiniz.',
  googlePlayActiveNote: 'Aktif Google Play aboneliği • Play Store’da yönetilir',
  googlePlaySubPortalReady: 'Google Play abonelik sayfası hazır:',
  googlePlayOpenPlayStoreBtn: 'Google Play Aboneliklerini Aç',
  googlePlayUnavailableInApp:
    'Google Play Billing bu Android kurulumunda henüz etkin değil. Chrome çubuğunun görünmediğinden ve Android paketinde Google Play Billing’in etkinleştirildiğinden emin olun.',
};

const PLAY_EL: PlayBillingDict = {
  payWithGooglePlay: (p) => `Πληρωμή με Google Play (${p})`,
  startTrialWithGooglePlay: 'Συνδρομή μέσω Google Play',
  googlePlaySecureShort: 'Ασφαλής πληρωμή Google Play • Ακύρωση από το Play Store',
  googlePlayTrustLeft: 'Χρέωση Google Play',
  googlePlayTrustRight: 'Συγχρονισμένος λογαριασμός',
  googlePlayProcessing: 'Σύνδεση με το Google Play Billing...',
  googlePlayCancelled: 'Η πληρωμή Google Play ακυρώθηκε.',
  googlePlayRestoreBtn: 'Επαναφορά αγοράς Google Play',
  googlePlayRestoring: 'Έλεγχος αγορών Google Play...',
  googlePlayRestoreSuccess: 'Η συνδρομή Google Play επαναφέρθηκε και ενεργοποιήθηκε!',
  googlePlayRestoreNone: 'Δεν βρέθηκε ενεργή συνδρομή Google Play.',
  googlePlayVerifyPending:
    'Η αγορά καταχωρήθηκε. Η επαλήθευση διακομιστή απαιτεί λογαριασμό υπηρεσίας και ID προϊόντων στο Play Console.',
  googlePlayManageBtn: 'Διαχείριση / Ακύρωση στο Google Play',
  googlePlayCancelNote:
    'Η συνδρομή σας γίνεται από το Google Play και μπορεί να τροποποιηθεί ή να ακυρωθεί στο Play Store.',
  googlePlayActiveNote: 'Ενεργή συνδρομή Google Play • Διαχείριση στο Play Store',
  googlePlaySubPortalReady: 'Η σελίδα συνδρομών Google Play είναι έτοιμη:',
  googlePlayOpenPlayStoreBtn: 'Άνοιγμα συνδρομών Google Play',
  googlePlayUnavailableInApp:
    'Το Google Play Billing δεν είναι ακόμα ενεργό σε αυτήν την εγκατάσταση Android. Βεβαιωθείτε ότι δεν εμφανίζεται η μπάρα του Chrome και ότι το Google Play Billing είναι ενεργοποιημένο στο πακέτο Android.',
};

const PLAY_CS: PlayBillingDict = {
  payWithGooglePlay: (p) => `Zaplatit přes Google Play (${p})`,
  startTrialWithGooglePlay: 'Předplatit přes Google Play',
  googlePlaySecureShort: 'Zabezpečeno Google Play • Zrušení v Obchodě Play',
  googlePlayTrustLeft: 'Fakturace Google Play',
  googlePlayTrustRight: 'Synchronizovaný účet',
  googlePlayProcessing: 'Připojování ke Google Play Billing...',
  googlePlayCancelled: 'Platba Google Play zrušena.',
  googlePlayRestoreBtn: 'Obnovit nákup Google Play',
  googlePlayRestoring: 'Ověřování nákupů Google Play...',
  googlePlayRestoreSuccess: 'Předplatné Google Play obnoveno a aktivováno!',
  googlePlayRestoreNone: 'Nebylo nalezeno žádné aktivní předplatné Google Play.',
  googlePlayVerifyPending:
    'Nákup zaznamenán. Serverové ověření vyžaduje účet služby a ID produktů v Play Console.',
  googlePlayManageBtn: 'Spravovat / Zrušit na Google Play',
  googlePlayCancelNote:
    'Předplatné spravuje Google Play. Můžete ho kdykoli upravit nebo zrušit v Obchodě Google Play.',
  googlePlayActiveNote: 'Aktivní předplatné Google Play • Spravováno v Obchodě Play',
  googlePlaySubPortalReady: 'Stránka předplatných Google Play připravena:',
  googlePlayOpenPlayStoreBtn: 'Otevřít předplatná Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing zatím není v této instalaci Androidu aktivní. Ujistěte se, že se nezobrazuje lišta Chrome a že je v balíčku Android zapnuto Google Play Billing.',
};

const PLAY_RO: PlayBillingDict = {
  payWithGooglePlay: (p) => `Plătește cu Google Play (${p})`,
  startTrialWithGooglePlay: 'Abonează-te prin Google Play',
  googlePlaySecureShort: 'Plată securizată Google Play • Anulare din Play Store',
  googlePlayTrustLeft: 'Facturare Google Play',
  googlePlayTrustRight: 'Cont sincronizat',
  googlePlayProcessing: 'Conectare la Google Play Billing...',
  googlePlayCancelled: 'Plata Google Play a fost anulată.',
  googlePlayRestoreBtn: 'Restaurează achiziția Google Play',
  googlePlayRestoring: 'Se verifică achizițiile Google Play...',
  googlePlayRestoreSuccess: 'Abonamentul Google Play a fost restaurat și activat!',
  googlePlayRestoreNone: 'Nu a fost găsit niciun abonament Google Play activ.',
  googlePlayVerifyPending:
    'Achiziție înregistrată. Verificarea pe server necesită contul de serviciu și ID-urile de produs în Play Console.',
  googlePlayManageBtn: 'Gestionează / Anulează pe Google Play',
  googlePlayCancelNote:
    'Abonamentul este gestionat de Google Play și poate fi modificat sau anulat din Google Play Store.',
  googlePlayActiveNote: 'Abonament Google Play activ • Gestionat în Play Store',
  googlePlaySubPortalReady: 'Pagina de abonamente Google Play este gata:',
  googlePlayOpenPlayStoreBtn: 'Deschide abonamentele Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing nu este încă activ pe această instalare Android. Asigură-te că bara Chrome nu mai apare și că Google Play Billing este activat în pachetul Android.',
};

const PLAY_UK: PlayBillingDict = {
  payWithGooglePlay: (p) => `Оплатити через Google Play (${p})`,
  startTrialWithGooglePlay: 'Підписатися через Google Play',
  googlePlaySecureShort: 'Безпечна оплата Google Play • Скасування у Play Маркеті',
  googlePlayTrustLeft: 'Оплата Google Play',
  googlePlayTrustRight: 'Синхронізований акаунт',
  googlePlayProcessing: 'Підключення до Google Play Billing...',
  googlePlayCancelled: 'Оплату через Google Play скасовано.',
  googlePlayRestoreBtn: 'Відновити покупку Google Play',
  googlePlayRestoring: 'Перевірка покупок Google Play...',
  googlePlayRestoreSuccess: 'Підписку Google Play відновлено та активовано!',
  googlePlayRestoreNone: 'Активну підписку Google Play не знайдено.',
  googlePlayVerifyPending:
    'Покупку отримано. Для перевірки на сервері потрібен сервісний акаунт і ID продуктів у Play Console.',
  googlePlayManageBtn: 'Керувати / Скасувати у Google Play',
  googlePlayCancelNote:
    'Підпискою керує Google Play. Ви можете змінити або скасувати її будь-коли в Google Play Маркеті.',
  googlePlayActiveNote: 'Активна підписка Google Play • Керування у Play Маркеті',
  googlePlaySubPortalReady: 'Сторінка підписок Google Play готова:',
  googlePlayOpenPlayStoreBtn: 'Відкрити підписки Google Play',
  googlePlayUnavailableInApp:
    'Google Play Billing ще не активний на цьому Android-пристрої. Переконайтеся, що панель Chrome не відображається і Google Play Billing увімкнено в Android-пакеті.',
};

export const PLAY_BILLING_I18N: Record<Language, PlayBillingDict> = {
  fr: PLAY_FR,
  en: PLAY_EN,
  es: PLAY_ES,
  de: PLAY_DE,
  it: PLAY_IT,
  pt: PLAY_PT,
  nl: PLAY_NL,
  pl: PLAY_PL,
  no: PLAY_NO,
  sv: PLAY_SV,
  da: PLAY_DA,
  fi: PLAY_FI,
  ru: PLAY_RU,
  ja: PLAY_JA,
  zh: PLAY_ZH,
  ar: PLAY_AR,
  tr: PLAY_TR,
  el: PLAY_EL,
  cs: PLAY_CS,
  ro: PLAY_RO,
  uk: PLAY_UK,
};

export const getPlayBillingDict = (lang: Language): PlayBillingDict => {
  return PLAY_BILLING_I18N[lang] || PLAY_BILLING_I18N.fr;
};
