// ============================================================
// EGTPH — SYSTÈME DE TRADUCTION AR/FR
// ============================================================
var LANG = {
  ar: {
    // HEADER
    app_title: 'حاسبة الخرسانة المسلحة',
    app_sub: 'Calcul Béton Armé v5.2 — Oued Sly, Chlef',
    btn_print: 'طباعة',
    // SIDEBAR CATEGORIES
    cat_structures: 'الهياكل',
    cat_extra: 'هياكل إضافية',
    // SIDEBAR ITEMS
    nav_cfg: 'الإعدادات',
    nav_reg: 'Regard de visite',
    nav_tamp: 'Tampon / البلوعة',
    nav_boit: 'Boîte branchement',
    nav_resR: 'خزان مستطيل',
    nav_resC: 'خزان دائري',
    nav_dall: 'Dalle / بلاطة',
    nav_cham: 'غرفة / Chambre',
    nav_bsn: 'حوض الترسيب',
    nav_dtamp: 'Dalle + Tampon',
    nav_seml: 'Semelle filante',
    nav_poteau: 'عمود / Poteau',
    nav_puis: 'حوض تجميع',
    // TABS
    tab_inp: 'الإدخال',
    tab_res: 'النتائج',
    tab_ferr: 'المقطع والمسقط',
    tab_acier: 'الحديد 3D',
    tab_coff: 'القالب',
    tab_coup: 'مخطط القص',
    tab_coul: 'الصب',
    tab_fiche: 'البطاقة التقنية',
    // SETTINGS
    cfg_title: 'الإعدادات العامة',
    cfg_sub: 'جدول الأقطار · enrobage · وحدات · طول الأسياخ · منطقة التشابك',
    cfg_diam_title: 'جدول الأقطار — أسياخ / قنطار',
    cfg_diam_info: 'حدد عدد الأسياخ في القنطار لكل قطر حسب طول السيخ المستخدم',
    cfg_bar_len: 'طول السيخ القياسي (م)',
    cfg_custom: 'طول مخصص (م)',
    cfg_col_d: 'Ø',
    cfg_col_kgm: 'kg/m',
    cfg_col_auto: 'أسياخ/قنطار (تلقائي)',
    cfg_col_manual: 'أسياخ/قنطار (يدوي )',
    cfg_save: 'حفظ',
    cfg_reset: 'إعادة تعيين',
    cfg_general: 'إعدادات الحساب',
    cfg_enrobage: 'Enrobage (مم) — تغطية الحديد',
    cfg_unit: 'وحدة النتائج',
    cfg_unit_q: 'قنطار',
    cfg_unit_kg: 'كيلوغرام',
    cfg_zone: 'منطقة التشابك (Recouvrement)',
    cfg_dens: 'كثافة الخرسانة (kg/m³)',
    cfg_hook_title: 'نوع الخطافات الافتراضية',
    cfg_hook_label: 'خطافات الأسياخ الرئيسية',
    cfg_guide_title: 'دليل الاستخدام',
    cfg_guide: '1⃣ اضبط جدول الأقطار\n2⃣ اختر الهيكل من القائمة\n3⃣ أدخل الأبعاد — الرسم 3D تلقائي\n4⃣ اضغط احسب',
    // COMMON FIELDS
    fld_L_int: 'L interne (cm)',
    fld_l_int: 'l interne (cm)',
    fld_H: 'Hauteur H (cm)',
    fld_e: 'Ép. mur e (cm)',
    fld_ef: 'Ép. radier ef (cm)',
    fld_cover: 'Couverture',
    fld_nappes: 'Nappes',
    fld_1nappe: '1 طبقة',
    fld_2nappes: '2 طبقات',
    fld_pipes: 'Passages de tuyaux — ثقوب الأنابيب',
    fld_nb_pipes: 'Nombre',
    fld_wall: 'Paroi',
    fld_wall_f: 'الوجه الأمامي',
    fld_wall_b: 'الوجه الخلفي',
    fld_wall_r: 'الجانب الأيمن',
    fld_wall_l: 'الجانب الأيسر',
    fld_dn: 'DN pipe',
    fld_ht_fond: 'ارتفاع من الأرضية (cm)',
    // FERRAILLAGE
    fld_ferr_title: 'Ferraillage — التسليح',
    fld_vert: 'Ø عمودي',
    fld_horiz: 'Ø أفقي',
    fld_esp_v: 'تباعد عمودي (cm)',
    fld_esp_h: 'تباعد أفقي (cm)',
    fld_cadres: 'Cadres / كادرات',
    fld_d_cadres: 'Ø كادرات',
    fld_esp_c: 'تباعد كادرات (cm)',
    fld_radier: 'Radier — الأرضية',
    fld_rad_nappes: 'طبقات الأرضية',
    fld_x: 'Ø X',
    fld_y: 'Ø Y',
    fld_esp_x: 'تباعد X (cm)',
    fld_esp_y: 'تباعد Y (cm)',
    // 3D
    fld_3d: 'رسم ثلاثي الأبعاد',
    fld_3d_hint: 'اسحب للتدوير · عجلة للتكبير',
    // BUTTONS
    btn_calc: 'احسب الكميات',
    btn_calc_short: 'احسب',
    // RESULTS
    res_conc: 'الخرسانة الكلية',
    res_steel_kg: 'وزن الحديد',
    res_steel_q: 'الحديد بالقناطر',
    res_ratio: 'معدل التسليح',
    res_cap: 'سعة التخزين',
    res_vol: 'حجم الحوض',
    res_by_diam: 'تفصيل الحديد بالقطر',
    res_nb: 'عدد القطع',
    res_kg: 'كغ',
    res_quintal: 'قنطار',
    res_buy: 'تقدير الشراء',
    res_detail: 'تفصيل عناصر الحديد',
    res_elem: 'العنصر',
    res_len_bar: 'طول/سيخة (م)',
    res_total_len: 'الطول الكلي (م)',
    res_notes: 'ملاحظات',
    res_total: 'الإجمالي',
    res_weight_conc: 'الوزن الكلي',
    // COUPAGE
    coup_title: 'مخطط القص',
    coup_info: 'كل شريط سيخ كامل: القطع بطولها بالمتر ورقمها في الجدول، والمخطط هو الباقي.',
    coup_bar_std: 'سيخة قياسية',
    coup_waste: 'هدر',
    coup_waste_kg: 'وزن الهدر',
    coup_pieces: 'عدد القطع',
    coup_len_piece: 'طول القطعة (م)',
    coup_per_bar: 'قطع/سيخة',
    coup_needed: 'أسياخ مطلوبة',
    // COULAGE
    coul_title: 'مخطط الصب',
    coul_info: 'ترتيب الصب الموصى به لضمان الجودة',
    coul_phase: 'المرحلة',
    coul_elem: 'العنصر',
    coul_vol: 'm³',
    coul_notes: 'ملاحظات',
    coul_total: 'الإجمالي',
    coul_weight: 'الوزن',
    coul_tips: 'توصيات الصب',
    // AI
    ai_title: 'مساعد EGTPH',
    ai_sub: 'أجوبة جاهزة، بلا إنترنت',
    ai_placeholder: 'اسأل عن: enrobage, crochet, Ø10...',
    ai_send: 'إرسال',
    ai_welcome: ['مرحباً يوسف! ','أنا مساعدك المحلي — بلا إنترنت.','اسألني عن: enrobage، crochets، recouvrement،','أقطار الحديد، الخرسانة، التسليح، وأي شيء في البرنامج.'],
    // WARN BOXES
    warn_fill: 'أدخل الأبعاد واضغط احسب',
    warn_calc: 'احسب أولاً',
    warn_dims: 'أدخل جميع الأبعاد',
    toast_saved: 'تم حفظ الإعدادات',
    toast_calc: 'تم الحساب بنجاح',
    // REGARD
    reg_title: 'مشعب التفتيش',
    reg_sub: '4 جدران + أرضية + ثقوب أنابيب — حساب دقيق',
    // TAMPON
    tamp_title: 'إطار الغطاء / البلوعة',
    tamp_sub: 'إطار خرساني مسلح — Tampon fonte 850×850 D400',
    tamp_info: 'الغطاء الحديدي: Tampon fonte 850×850 D400',
    tamp_poignees: 'Poignées de manutention — مقابض الرفع',
    tamp_no_poignee: 'بدون',
    tamp_2p: '2 مقبض',
    tamp_4p: '4 مقابض',
    tamp_d_p: 'Ø مقابض',
    // RESERVOIR
    resR_title: 'خزان مستطيل',
    resR_sub: 'خزان مياه خرساني مسلح مستطيل',
    resC_title: 'خزان دائري',
    resC_sub: 'حسابات دقيقة للأنظمة الدائرية',
    resC_D: 'Diamètre interne D (م)',
    resC_rings: 'Ø حلقات أفقية',
    resC_esp_r: 'تباعد الحلقات (cm)',
    resC_vert: 'Ø عمودي',
    resC_esp_v: 'تباعد عمودي (cm)',
    // BASSIN
    bsn_title: 'حوض الترسيب',
    bsn_sub: 'حوض خرساني مع جدران داخلية وثقوب قنوات',
    bsn_cloisons: 'Cloisons intérieures — جدران داخلية',
    bsn_nb_cl: 'عدد الجدران الداخلية',
    bsn_dir: 'الاتجاه',
    bsn_trans: 'عرضي',
    bsn_long: 'طولي',
    bsn_ouv: 'فتحة سفلية (cm)',
    // DALLE
    dall_title: 'بلاطة',
    dall_sub: 'سقف أو أرضية خرسانية مسلحة',
    dall_princ: 'Ø رئيسي',
    dall_rep: 'Ø توزيعي',
    dall_esp_p: 'تباعد رئيسي (cm)',
    dall_esp_r: 'تباعد توزيعي (cm)',
    // DTAMP
    dtamp_title: 'بلاطة الغطاء مع فتحة الغطاء الحديدي',
    dtamp_sub: 'بلاطة خرسانية مسلحة مع غطاء حديد زهر مدمج',
    dtamp_type: 'نوع الغطاء',
    dtamp_pos: 'موضع الغطاء',
    dtamp_center: 'المنتصف',
    dtamp_offset: 'إزاحة',
    dtamp_lev: 'Trous de levage — ثقوب الرفع',
    dtamp_no_lev: 'بدون',
    dtamp_4lev: '4 ثقوب (كالصورة)',
    dtamp_2lev: '2 ثقوب',
    dtamp_renfort: 'Renfort autour du tampon',
    dtamp_yes: 'نعم (موصى به)',
    dtamp_no: 'لا',
    dtamp_d_ren: 'Ø renfort',
    dtamp_nb_ren: 'عدد الأسياخ',
    dtamp_chairs: 'Chaises (2 طبقات)',
    // CHAM
    cham_title: 'غرفة',
    cham_sub: 'غرفة خرسانية مستطيلة أو مربعة أو دائرية',
    // SEMELLE
    seml_title: 'قاعدة خطية',
    seml_sub: 'أساس خطي مسلح تحت الجدران',
    seml_B: 'Largeur B (cm)',
    seml_H: 'Hauteur H (cm)',
    seml_long: 'Armatures longitudinales — الأسياخ الطولية',
    seml_d_long: 'Ø طولي',
    seml_nb_long: 'عدد الأسياخ',
    seml_trans: 'Cadres transversaux — الكادرات العرضية',
    seml_chapeau: 'Chapeau — قبعة',
    seml_d_ch: 'Ø قبعة',
    seml_nb_ch: 'عدد القبعات',
    // POTEAU
    pot_title: 'عمود',
    pot_sub: 'عمود خرساني مسلح مستطيل أو مربع أو دائري',
    pot_shape: 'شكل العمود',
    pot_rect: 'مستطيل',
    pot_sq: 'مربع',
    pot_circ: 'دائري',
    pot_Hl: 'Hauteur libre (م)',
    pot_d_long: 'Ø barres longitudinales',
    pot_nb: 'عدد الأسياخ',
    pot_d_cad: 'Ø cadres/étriers',
    pot_esp_c: 'تباعد الكادرات (cm)',
    // PUISARD
    puis_title: 'حوض تجميع',
    puis_sub: 'حفرة تجميع المياه أو الصرف الصحي',
    cfg_limit: 'هذا البرنامج يحسب الكميات فقط. القطر والتباعد يحددهما مكتب الدراسات.',
    cat_tools: 'أدوات المشروع', nav_prix: 'حاسبة التكلفة', nav_recap: 'ملخص المشروع', nav_proj: 'حفظ / تحميل',
    err_val: 'القيمة ناقصة أو غير صحيحة', err_cov: 'السمك لا يكفي لتغطية الحديد من الجهتين', err_tamp: 'الغطاء لا يدخل في البلاطة مع تغطية الحديد', err_tuyau: 'الأنبوب أكبر من مكانه في الجدار',
    res_open: 'الفتحة الداخلية', res_incl: 'الحساب يشمل: الخطافات', res_incl2: 'التشابك',
    ded_t: 'خُصم من الخرسانة:', ded_o: 'فتحة الغطاء', ded_h: 'ثقوب الأنابيب',
    new_ok: 'مسح كل المدخلات والبدء من جديد؟', rec_open: 'فتح', rec_del: 'حذف', rec_old: 'نسخة قديمة بلا بيانات', rec_none: 'لا توجد مشاريع محفوظة في هذا الجهاز',
    rec_del_ok: 'حذف هذا المشروع من الجهاز؟', no3d: 'الرسم ثلاثي الأبعاد يحتاج الإنترنت. الحساب يعمل بدونه.',
    m_need: 'احسب هيكلاً أولاً', m_added: 'أُضيف: ', m_import: 'استُورد: ', m_clear: 'مسح كل الهياكل المضافة؟', m_empty: 'لا توجد هياكل. أضف أولاً',
    m_saved: 'حُفظ المشروع: ', m_loaded: 'حُمّل: ', m_unknown: 'ملف غير معروف', m_bad: 'خطأ في قراءة الملف', m_struct: 'هيكل ', px_qty: 'أدخل الكميات أولاً',
    px_c: 'تكلفة الخرسانة', px_s: 'تكلفة الحديد', px_b: 'المجموع قبل الاحتياط', px_t: 'التكلفة الإجمالية', px_m: 'احتياط', px_item: 'البند', px_q: 'الكمية', px_u: 'السعر الوحدوي', px_v: 'التكلفة',
    px_cem: 'إسمنت', px_sab: 'رمل', px_gra: 'حصى', px_mo: 'عمالة الصب', px_ac: 'حديد تسليح', px_sac: 'كيس', px_tot: 'المجموع مع الاحتياط', cur: 'دج',
    coul_tip_list: '• الماء/الإسمنت (E/C): ‏0.45 أو أقل للهياكل المائية، 0.55 أو أقل للهياكل العادية<br>• إضافة مانعة للتسرب للخزانات والمشاعب<br>• الهزاز (إبرة Ø50mm) كل 30 سم، مع تداخل 10 سم بين المناطق<br>• التبليل 7 أيام على الأقل أو غشاء حفظ الرطوبة<br>• 48 ساعة بعد الأرضية قبل نزع جوانب القالب، و7 أيام قبل قالب السقف<br>• حرارة الصب: من 10 إلى 35 درجة',
  },
  fr: {
    // HEADER
    app_title: 'Calculateur Béton Armé',
    app_sub: 'Calcul BA v5.2 — Oued Sly, Chlef',
    btn_print: 'Imprimer',
    // SIDEBAR
    cat_structures: 'Ouvrages',
    cat_extra: 'Ouvrages supplémentaires',
    nav_cfg: 'Paramètres',
    nav_reg: 'Regard de visite',
    nav_tamp: 'Tampon / Avaloir',
    nav_boit: 'Boîte de branchement',
    nav_resR: 'Réservoir rect.',
    nav_resC: 'Réservoir circ.',
    nav_dall: 'Dalle / Plancher',
    nav_cham: 'Chambre / Salle',
    nav_bsn: 'Bassin de décantation',
    nav_dtamp: 'Dalle + Tampon',
    nav_seml: 'Semelle filante',
    nav_poteau: 'Poteau BA',
    nav_puis: 'Puisard / Fosse',
    // TABS
    tab_inp: 'Saisie',
    tab_res: 'Résultats',
    tab_ferr: 'Coupe et plan',
    tab_acier: 'Acier 3D',
    tab_coff: 'Coffrage',
    tab_coup: 'Plan de coupe',
    tab_coul: 'Plan de coulage',
    tab_fiche: 'Fiche technique',
    // SETTINGS
    cfg_title: 'Paramètres généraux',
    cfg_sub: 'Tableau des diamètres · Enrobage · Unités · Longueur des barres',
    cfg_diam_title: 'Tableau des diamètres — barres/quintal',
    cfg_diam_info: 'Définissez le nombre de barres par quintal selon la longueur standard utilisée',
    cfg_bar_len: 'Longueur standard (m)',
    cfg_custom: 'Longueur personnalisée (m)',
    cfg_col_d: 'Ø',
    cfg_col_kgm: 'kg/m',
    cfg_col_auto: 'Barres/quintal (auto)',
    cfg_col_manual: 'Barres/quintal (manuel )',
    cfg_save: 'Enregistrer',
    cfg_reset: 'Réinitialiser',
    cfg_general: 'Paramètres de calcul',
    cfg_enrobage: 'Enrobage (mm)',
    cfg_unit: 'Unité des résultats',
    cfg_unit_q: 'Quintal',
    cfg_unit_kg: 'Kilogramme',
    cfg_zone: 'Zone de recouvrement',
    cfg_dens: 'Densité béton (kg/m³)',
    cfg_hook_title: 'Type de crochets par défaut',
    cfg_hook_label: 'Crochets des barres principales',
    cfg_guide_title: 'Guide d\'utilisation',
    cfg_guide: '1⃣ Configurer le tableau des diamètres\n2⃣ Choisir l\'ouvrage dans le menu\n3⃣ Saisir les dimensions — Vue 3D automatique\n4⃣ Cliquer Calculer',
    // COMMON FIELDS
    fld_L_int: 'L intérieur (cm)',
    fld_l_int: 'l intérieur (cm)',
    fld_H: 'Hauteur H (cm)',
    fld_e: 'Ép. mur e (cm)',
    fld_ef: 'Ép. radier ef (cm)',
    fld_cover: 'Couverture',
    fld_nappes: 'Nappes',
    fld_1nappe: '1 nappe',
    fld_2nappes: '2 nappes',
    fld_pipes: 'Passages de tuyaux',
    fld_nb_pipes: 'Nombre',
    fld_wall: 'Paroi',
    fld_wall_f: 'Face avant',
    fld_wall_b: 'Face arrière',
    fld_wall_r: 'Face droite',
    fld_wall_l: 'Face gauche',
    fld_dn: 'DN tuyau',
    fld_ht_fond: 'Haut./fond (cm)',
    fld_ferr_title: 'Ferraillage',
    fld_vert: 'Ø vertical',
    fld_horiz: 'Ø horizontal',
    fld_esp_v: 'Espacement vert. (cm)',
    fld_esp_h: 'Espacement horiz. (cm)',
    fld_cadres: 'Cadres / Étriers',
    fld_d_cadres: 'Ø cadres',
    fld_esp_c: 'Espacement cadres (cm)',
    fld_radier: 'Radier',
    fld_rad_nappes: 'Nappes radier',
    fld_x: 'Ø X',
    fld_y: 'Ø Y',
    fld_esp_x: 'Espacement X (cm)',
    fld_esp_y: 'Espacement Y (cm)',
    fld_3d: 'Vue 3D',
    fld_3d_hint: 'Glisser pour tourner · Molette pour zoomer',
    btn_calc: 'Calculer les quantités',
    btn_calc_short: 'Calculer',
    res_conc: 'Béton total',
    res_steel_kg: 'Poids acier',
    res_steel_q: 'Acier en quintaux',
    res_ratio: 'Taux d\'armature',
    res_cap: 'Capacité de stockage',
    res_vol: 'Volume du bassin',
    res_by_diam: 'Détail acier par diamètre',
    res_nb: 'Nb de pièces',
    res_kg: 'kg',
    res_quintal: 'Quintal',
    res_buy: 'Estimation achat',
    res_detail: 'Détail des armatures',
    res_elem: 'Élément',
    res_len_bar: 'Long./barre (m)',
    res_total_len: 'Longueur totale (m)',
    res_notes: 'Remarques',
    res_total: 'Total',
    res_weight_conc: 'Poids total',
    coup_title: 'Plan de coupe optimisé',
    coup_info: 'Chaque bande est une barre entière : longueur (m) et repère de chaque pièce, chute hachurée.',
    coup_bar_std: 'barre(s) standard',
    coup_waste: 'Chute',
    coup_waste_kg: 'Poids chute',
    coup_pieces: 'Nb de pièces',
    coup_len_piece: 'Long. pièce (m)',
    coup_per_bar: 'Pièces/barre',
    coup_needed: 'Barres nécessaires',
    coul_title: 'Plan de coulage',
    coul_info: 'Ordre de coulage recommandé',
    coul_phase: 'Phase',
    coul_elem: 'Élément',
    coul_vol: 'm³',
    coul_notes: 'Remarques',
    coul_total: 'Total',
    coul_weight: 'Poids',
    coul_tips: 'Recommandations de coulage',
    ai_title: 'Assistant EGTPH',
    ai_sub: 'Réponses prêtes, sans internet',
    ai_placeholder: 'Posez votre question: enrobage, crochet, Ø10...',
    ai_send: 'Envoyer',
    ai_welcome: ['Bonjour! ','Je suis votre assistant local — sans internet.','Posez vos questions sur: enrobage, crochets,','recouvrements, diamètres, béton, ferraillage...'],
    warn_fill: 'Saisir les dimensions et cliquer Calculer',
    warn_calc: 'Calculer d\'abord',
    warn_dims: 'Saisir toutes les dimensions',
    toast_saved: 'Paramètres enregistrés',
    toast_calc: 'Calcul effectué avec succès',
    reg_title: 'Regard de visite',
    reg_sub: '4 parois + radier + passages tuyaux — calcul précis',
    tamp_title: 'Tampon / Avaloir',
    tamp_sub: 'Encadrement BA — Tampon fonte 850×850 D400',
    tamp_info: 'Tampon fonte ductile 850×850 D400',
    tamp_poignees: 'Poignées de manutention',
    tamp_no_poignee: 'Sans',
    tamp_2p: '2 poignées',
    tamp_4p: '4 poignées',
    tamp_d_p: 'Ø poignées',
    resR_title: 'Réservoir rectangulaire',
    resR_sub: 'Réservoir BA rectangulaire',
    resC_title: 'Réservoir circulaire',
    resC_sub: 'Calcul précis — anneaux + barres verticales',
    resC_D: 'Diamètre intérieur D (m)',
    resC_rings: 'Ø anneaux horizontaux',
    resC_esp_r: 'Espacement anneaux (cm)',
    resC_vert: 'Ø vertical',
    resC_esp_v: 'Espacement vert. (cm)',
    bsn_title: 'Bassin de décantation',
    bsn_sub: 'Bassin BA avec cloisons intérieures optionnelles',
    bsn_cloisons: 'Cloisons intérieures',
    bsn_nb_cl: 'Nombre de cloisons',
    bsn_dir: 'Direction',
    bsn_trans: 'Transversale',
    bsn_long: 'Longitudinale',
    bsn_ouv: 'Ouverture basse (cm)',
    dall_title: 'Dalle / Plancher',
    dall_sub: 'Dalle ou plancher BA',
    dall_princ: 'Ø principal',
    dall_rep: 'Ø répartition',
    dall_esp_p: 'Espacement principal (cm)',
    dall_esp_r: 'Espacement répartition (cm)',
    dtamp_title: 'Dalle de couverture + Tampon intégré',
    dtamp_sub: 'Dalle BA avec tampon fonte intégré au coulage',
    dtamp_type: 'Type de tampon',
    dtamp_pos: 'Position du tampon',
    dtamp_center: 'Centré',
    dtamp_offset: 'Décalé',
    dtamp_lev: 'Trous de levage',
    dtamp_no_lev: 'Sans',
    dtamp_4lev: '4 trous (comme photo)',
    dtamp_2lev: '2 trous',
    dtamp_renfort: 'Renfort autour du tampon',
    dtamp_yes: 'Oui (recommandé)',
    dtamp_no: 'Non',
    dtamp_d_ren: 'Ø renfort',
    dtamp_nb_ren: 'Nombre de barres',
    dtamp_chairs: 'Chaises (2 nappes)',
    cham_title: 'Chambre / Grande salle',
    cham_sub: 'Chambre BA rectangulaire, carrée ou circulaire',
    seml_title: 'Semelle filante',
    seml_sub: 'Fondation filante sous mur',
    seml_B: 'Largeur B (cm)',
    seml_H: 'Hauteur H (cm)',
    seml_long: 'Armatures longitudinales',
    seml_d_long: 'Ø longitudinal',
    seml_nb_long: 'Nombre de barres',
    seml_trans: 'Cadres transversaux',
    seml_chapeau: 'Chapeaux',
    seml_d_ch: 'Ø chapeaux',
    seml_nb_ch: 'Nombre de chapeaux',
    pot_title: 'Poteau BA',
    pot_sub: 'Poteau rectangulaire, carré ou circulaire',
    pot_shape: 'Forme du poteau',
    pot_rect: 'Rectangulaire',
    pot_sq: 'Carré',
    pot_circ: 'Circulaire',
    pot_Hl: 'Hauteur libre (m)',
    pot_d_long: 'Ø barres longitudinales',
    pot_nb: 'Nombre de barres',
    pot_d_cad: 'Ø cadres/étriers',
    pot_esp_c: 'Espacement cadres (cm)',
    puis_title: 'Puisard / Fosse',
    puis_sub: 'Fosse de collecte des eaux',
    cfg_limit: "Ce programme calcule les quantités seulement. Diamètres et espacements : bureau d'études.",
    cat_tools: 'Outils du projet', nav_prix: 'Coût estimatif', nav_recap: 'Récapitulatif', nav_proj: 'Enregistrer / Charger',
    err_val: 'Valeur manquante ou incorrecte', err_cov: "Épaisseur insuffisante pour l'enrobage des deux faces", err_tamp: "Le tampon ne tient pas dans la dalle avec l'enrobage", err_tuyau: 'Le tuyau ne tient pas dans la paroi',
    res_open: 'Ouverture intérieure', res_incl: 'Calcul avec : crochets', res_incl2: 'recouvrements',
    ded_t: 'Déduit du béton :', ded_o: 'ouverture du tampon', ded_h: 'passages de tuyaux',
    new_ok: 'Effacer toute la saisie et recommencer ?', rec_open: 'Ouvrir', rec_del: 'Supprimer', rec_old: 'ancienne copie sans données', rec_none: 'Aucun projet enregistré sur cet appareil',
    rec_del_ok: "Supprimer ce projet de l'appareil ?", no3d: 'La vue 3D a besoin d\'internet. Le calcul fonctionne sans elle.',
    m_need: "Calculer d'abord un ouvrage", m_added: 'Ajouté : ', m_import: 'Importé : ', m_clear: 'Effacer tous les ouvrages ajoutés ?', m_empty: 'Aucun ouvrage à exporter',
    m_saved: 'Projet enregistré : ', m_loaded: 'Chargé : ', m_unknown: 'Fichier inconnu', m_bad: 'Erreur de lecture du fichier', m_struct: 'Ouvrage ', px_qty: "Saisir d'abord les quantités",
    px_c: 'Coût du béton', px_s: "Coût de l'acier", px_b: 'Total avant marge', px_t: 'Coût total', px_m: 'marge', px_item: 'Poste', px_q: 'Quantité', px_u: 'Prix unitaire', px_v: 'Coût',
    px_cem: 'Ciment', px_sab: 'Sable', px_gra: 'Gravier', px_mo: "Main d'œuvre coulage", px_ac: 'Acier', px_sac: 'sacs', px_tot: 'Total avec marge', cur: 'DA',
    coul_tip_list: "• E/C ≤ 0,45 pour les ouvrages hydrauliques, ≤ 0,55 pour les ouvrages courants<br>• Adjuvant d'étanchéité pour réservoirs et regards<br>• Vibration à l'aiguille Ø50 mm tous les 30 cm, recouvrement de 10 cm<br>• Cure humide 7 jours minimum ou curing compound<br>• 48 h après le radier avant décoffrage des joues, 7 jours avant décoffrage de la dalle<br>• Température de coulage : 10 à 35 °C",
  }
};

// textes fixes de la page : arabe → français
var FR_TX = { "Épingles — ربط الشبكتين": "Épingles (liaison des 2 nappes)", "العدد": "Nombre", "كل الهياكل بعددها، والحديد الذي تشتريه للمشروع كله": "Ouvrages avec leur nombre, et acier à acheter pour tout le projet", "أسياخ في 100 كغ": "Barres pour 100 kg", "أسياخ في القنطار": "Barres par quintal", "وزنه الحقيقي (كغ)": "Poids réel (kg)", "القنطار هنا بعدد الأسياخ كما في الورشة، والوزن الحقيقي بجانبه. غيّر العدد إذا كان المورد يعدّ بطريقة أخرى.": "Le quintal est compté en barres, comme au chantier ; le poids réel est à côté. Modifiable selon le fournisseur.", "أسياخ/قنطار يدوي": "Barres/quintal (manuel)", "المشاريع": "Projets", "الأسعار الظاهرة أمثلة: اكتب أسعارك. الخرسانة B25: دوزاج 350 كغ إسمنت/م³، رمل 0.4م³، حصى 0.8م³": "Prix d'exemple : saisir les vôtres. Béton B25 : 350 kg de ciment/m³, sable 0,4 m³, gravier 0,8 m³", "حاسبة الخرسانة المسلحة — Calcul Béton Armé v5.2 — Oued Sly, Chlef": "Calcul Béton Armé v5.2 — Oued Sly, Chlef", "جدول الأقطار · enrobage · وحدات · طول الأسياخ · منطقة التشابك": "Tableau des diamètres · Enrobage · Unités · Longueur des barres · Recouvrement", "جدول الأقطار — أسياخ / قنطار": "Tableau des diamètres — barres / quintal", "طول السيخ القياسي (م)": "Longueur standard des barres (m)", "6 م": "6 m", "12 م": "12 m", "مخصص": "Autre", "طول مخصص (م)": "Longueur personnalisée (m)", "أسياخ/قنطار تلقائي": "Barres/quintal (auto)", "أسياخ/قنطار يدوي ": "Barres/quintal (manuel )", "حفظ": "Enregistrer", "إعادة تعيين": "Réinitialiser", "إعدادات الحساب": "Paramètres de calcul", "Enrobage (مم) — تغطية الحديد": "Enrobage (mm)", "30 مم": "30 mm", "40 مم": "40 mm", "50 مم": "50 mm", "وحدة النتائج": "Unité des résultats", "قنطار": "Quintal", "كيلوغرام": "Kilogramme", "منطقة التشابك (Recouvrement)": "Longueur de recouvrement", "رجوع الأسياخ الأفقية في زوايا الجدران": "Retour des barres horizontales dans les angles", "كثافة الخرسانة (kg/m³)": "Densité du béton armé (kg/m³)", "نوع الخطافات الافتراضية": "Type de crochets", "خطافات الأسياخ الرئيسية": "Crochets des barres principales", "4 جدران + أرضية + ثقوب أنابيب — الحساب والرسم يتغيران مباشرة مع كل خانة": "4 parois, radier et passages de tuyaux : calcul et dessin suivent chaque saisie", "احسب": "Calculer", "الأبعاد (سم)": "Dimensions (cm)", "الأبعاد تلقائية =": "Dimensions automatiques =", "(المقياس الخارجي للمشعب)": "(dimensions extérieures du regard)", "مثال: L=100cm + 2×e=20cm → Dalle =": "Exemple : L=100cm + 2×e=20cm → Dalle =", "المنتصف": "Centré", "إزاحة": "Décalé", "Passages de tuyaux — ثقوب الأنابيب": "Passages de tuyaux", "Ferraillage — الجدران": "Ferraillage — Parois", "Nombre de nappes (جدران)": "Nombre de nappes (parois)", "Cadres / Étriers (طبقتان)": "Cadres / Étriers (2 nappes)", "اسحب للتدوير · عجلة للتكبير": "Glisser pour tourner · Molette ou pincement pour zoomer", "إطار خرساني مسلح — Tampon fonte 850×850 D400 + مقابض الرفع": "Cadre BA pour tampon fonte 850×850 D400 + poignées de manutention", "أبعاد الإطار (سم)": "Dimensions du cadre (cm)", "غطاء Tampon fonte 850×850 D400 — الإطار يحمله": "Tampon fonte 850×850 D400 porté par le cadre", "بدون": "Sans", "2 مقبض": "2 poignées", "4 مقابض": "4 poignées", "صندوق التوصيل الخرساني": "Boîte de branchement en béton armé", "ثقوب التوصيل": "Passages de tuyaux", "خزان مياه خرساني مسلح مستطيل الشكل": "Réservoir d'eau rectangulaire en béton armé", "الأبعاد (م)": "Dimensions (m)", "حسابات دقيقة للأنظمة الدائرية (anneaux + barres verticales)": "Anneaux + barres verticales", "سقف أو أرضية خرسانية مسلحة": "Dalle ou plancher en béton armé", "غرفة خرسانية مستطيلة أو مربعة أو دائرية": "Chambre BA rectangulaire ou carrée", "غرفة خرسانية مستطيلة أو مربعة": "Chambre BA rectangulaire ou carrée", "ثقوب الأنابيب": "Passages de tuyaux", "حوض مع جدران داخلية اختيارية وثقوب قنوات": "Bassin avec cloisons intérieures et passages de tuyaux", "ثقوب قنوات": "Passages de tuyaux", "بلاطة خرسانية مسلحة مع غطاء حديد زهر مدمج — حساب دقيق مع انقطاع الأسياخ عند الفتحة": "Dalle BA avec tampon fonte intégré, barres interrompues à l'ouverture", "أبعاد البلاطة (سم)": "Dimensions de la dalle (cm)", "Tampon fonte — الغطاء الحديدي": "Tampon fonte", "الغطاء حديد زهر مدمج في البلاطة أثناء الصب — مثل الصورة": "Tampon fonte posé dans la dalle au coulage", "نوع الغطاء": "Type de tampon", "موضع الغطاء": "Position du tampon", "ثقوب الرفع — Trous de levage": "Trous de levage", "4 ثقوب (كالصورة)": "4 trous", "2 ثقوب": "2 trous", "نعم (موصى به)": "Oui (recommandé)", "لا": "Non", "معاينة الأبعاد": "Aperçu des dimensions", "أساس خطي مسلح تحت الجدران": "Fondation filante sous murs", "عمود خرساني مسلح مستطيل أو مربع أو دائري": "Poteau BA rectangulaire, carré ou circulaire", "شكل العمود": "Forme du poteau", "مستطيل": "Rectangulaire", "مربع": "Carré", "دائري": "Circulaire", "حفرة تجميع المياه أو الصرف الصحي": "Fosse de collecte des eaux", "حاسبة التكلفة التقديرية": "Coût estimatif", "أدخل أسعار المواد الحالية للحصول على تكلفة تقريبية": "Saisir les prix actuels pour obtenir un coût approché", "أسعار المواد (بالدينار الجزائري)": "Prix des matériaux (DA)", "سعر الحديد (DA/قنطار)": "Acier (DA/quintal)", "سعر الإسمنت (DA/كيس 50كغ)": "Ciment (DA/sac 50 kg)", "سعر الرمل (DA/م³)": "Sable (DA/m³)", "سعر الحصى (DA/م³)": "Gravier (DA/m³)", "سعر العمالة الصب (DA/م³)": "Main d'œuvre coulage (DA/m³)", "نسبة التحفظ والاحتياط (%)": "Marge et imprévus (%)", "الأسعار للتقدير الأولي فقط — تحقق من السوق المحلي. الخرسانة B25: دوزاج 350 كغ إسمنت/م³، رمل 0.4م³، حصى 0.8م³": "Prix indicatifs à vérifier sur le marché local. Béton B25 : 350 kg de ciment/m³, sable 0,4 m³, gravier 0,8 m³", "الكميات المراد تسعيرها": "Quantités à chiffrer", "حجم الخرسانة (م³)": "Volume de béton (m³)", "وزن الحديد (كغ)": "Poids d'acier (kg)", "يمكنك نسخ النتائج من أي حساب وإدخالها هنا مباشرة": "Les résultats de n'importe quel calcul peuvent être repris ici", "احسب التكلفة": "Calculer le coût", "استيراد آخر حساب": "Importer le dernier calcul", "النتائج التفصيلية": "Résultat détaillé", "أدخل الكميات واضغط احسب": "Saisir les quantités puis Calculer", "ملخص المشروع": "Récapitulatif du projet", "مقارنة تراكمية لكل الهياكل المحسوبة في الجلسة الحالية": "Cumul de tous les ouvrages ajoutés", "تصدير CSV": "Exporter CSV", "مسح": "Effacer", "إضافة هيكل يدوياً": "Ajouter un ouvrage à la main", "اسم الهيكل": "Nom de l'ouvrage", "خرسانة (م³)": "Béton (m³)", "حديد (كغ)": "Acier (kg)", "أضف": "Ajouter", "أضف آخر حساب تلقائياً": "Ajouter le dernier calcul", "جدول الكميات التراكمي": "Tableau cumulé des quantités", "الهيكل": "Ouvrage", "حديد (قنطار)": "Acier (quintal)", "معدل تسليح (كغ/م³)": "Taux d'armature (kg/m³)", "حذف": "Suppr.", "لا توجد هياكل مضافة بعد — احسب أي هيكل ثم اضغط \"أضف آخر حساب\"": "Aucun ouvrage. Calculer un ouvrage puis « Ajouter le dernier calcul »", "حفظ / تحميل المشروع": "Enregistrer / Charger le projet", "احفظ كل المدخلات الحالية في ملف JSON وأعد تحميلها لاحقاً": "Enregistrer toute la saisie dans un fichier JSON et la recharger plus tard", "حفظ المشروع": "Enregistrer le projet", "اسم المشروع": "Nom du projet", "المكتب / المؤسسة": "Bureau / Entreprise", "الوصف (اختياري)": "Description (facultatif)", "حفظ كملف JSON": "Enregistrer (JSON)", "مشروع جديد": "Nouveau projet", "يحفظ جميع الإعدادات: جدول الأقطار، Enrobage، وحدات، Zone، وجميع أبعاد الهياكل": "Enregistre tous les paramètres et toutes les dimensions", "تحميل مشروع محفوظ": "Charger un projet enregistré", "اختر ملف JSON محفوظ سابقاً": "Choisir un fichier JSON", "اختر ملف JSON لتحميل المشروع": "Choisir un fichier JSON à charger", "تحميل مشروع سيستبدل جميع المدخلات الحالية": "Le chargement remplace toute la saisie actuelle", "المشاريع المحفوظة في هذا الجهاز": "Projets enregistrés sur cet appareil", "تحديث": "Actualiser", "مثال: المشعب R1": "Exemple : Regard R1", "مثال: مشروع شبكة الصرف — بوكاط": "Exemple : réseau d'assainissement", "ملاحظات...": "Remarques..." };
function trStatic(lang){
  var w=document.createTreeWalker(document.querySelector('.wrap').parentNode,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    var p=n.parentElement;return p&&!p.closest('script,style,[data-i18n],[id$="-ro"],[id$="-co"],#ai-panel,#prix-res .rgrid,#prix-res table')?1:2;}});
  var n;while(n=w.nextNode()){
    var k=n.nodeValue.trim();
    if(n.__ar===undefined||(n.nodeValue!==n.__ar&&n.nodeValue!==n.__fr)){
      if(window.AR_TX&&AR_TX[k]){n.__ar=n.nodeValue.replace(k,AR_TX[k]);n.__orig=n.nodeValue;}
      else if(k&&/[\u0600-\u06FF]/.test(k)){n.__ar=n.nodeValue;n.__orig=null;}
      else continue;
    } // texte réécrit par le programme
    var ar=n.__ar.trim(),o=n.__orig?n.__orig.trim():ar,fr=FR_TX[o]||o.replace(/\(م\)/g,'(m)').replace(/\(سم\)/g,'(cm)').replace(/\(مم\)/g,'(mm)');
    n.__fr=n.__ar.replace(ar,fr);n.nodeValue=lang==='fr'?n.__fr:n.__ar;
  }
  document.querySelectorAll('[placeholder]').forEach(function(e){
    if(e.__ar===undefined)e.__ar=e.placeholder;e.placeholder=lang==='fr'?(FR_TX[e.__ar]||e.__ar):e.__ar;});
}
var CUR_LANG = 'ar'; try{ CUR_LANG = localStorage.getItem('egtph_lang') || 'ar'; }catch(e){}

function t(key) {
  return (LANG[CUR_LANG] && LANG[CUR_LANG][key]) || (LANG['ar'] && LANG['ar'][key]) || key;
}

function applyLang(lang) {
  CUR_LANG = lang;
  try { localStorage.setItem('egtph_lang', lang); } catch(e){}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(function(el) {
    var key = el.getAttribute('data-i18n');
    var val = t(key);
    if (!val || key === '_') return;
    if (el.tagName === 'INPUT' && el.type !== 'number') el.placeholder = val;
    else if (el.tagName === 'OPTION') el.textContent = val;
    else el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(function(el) {
    var key = el.getAttribute('data-i18n-html');
    var val = t(key);
    if (val) el.innerHTML = val;
  });
  document.querySelectorAll('.lang-btn').forEach(function(b) {
    b.classList.toggle('on', b.dataset.lang === lang);
  });
  updPotShape();trStatic(lang);
  Object.keys(RES).forEach(function(k){showRes(k);showCoupage(k);showCoulage(k);});
  if(RES.dtamp&&RES.dtamp.fiche)RES.dtamp.fiche();
  hookInfo();renderRecap();refreshRecentProjects();
  if(document.getElementById('prix-res').querySelector('table'))calcPrix();
  if(window.CHANTIER){CHANTIER.force();CHANTIER.redessine();}
  updDTPrev();
  if(window.CALC)CALC.lang();
  if(window.ACIER)ACIER.lang();
  var msgs = document.getElementById('ai-msgs');
  if (msgs) { msgs.innerHTML = ''; addAIMsg('bot', t('ai_welcome')); }
}

// ============================================================
// EGTPH v5.2 — CONSTANTES MOTEUR
// ============================================================
var RW={6:.222,8:.395,10:.617,12:.888,14:1.208,16:1.578,20:2.466,25:3.854,32:6.313};
var DIAMS=[6,8,10,12,14,16,20,25,32];
var PIPES=['DN80','DN100','DN150','DN200','DN250','DN300','DN400','DN500','DN600','DN800','DN1000','DN1200'];

function hookLen(d,t){
  if(!d||t==='none')return 0;
  const r=d<=16?3*d:4*d;
  if(t==='90') return(r+12*d)/1e3;
  if(t==='135')return(r+10*d)/1e3;
  if(t==='180')return(Math.PI*r+4*d)/1e3;
  return 0;
}
// ---- LAPP ----
function lappLen(d,z){return((z==='I'?40:z==='III'?60:50)*d)/1e3;}
// ---- BARS ----
function nbBarsInDim(dim,sp,cov){const net=dim-2*cov;if(net<=0)return 1;return Math.floor(net/sp+1e-9)+1;}
function totalBL(dim,cov,d,h1,h2){return Math.max(0,(dim-2*cov)/100)+hookLen(d,h1)+hookLen(d,h2);}
// nombre de recouvrements : n barres de longueur std, chaque joint consomme un recouvrement
function nbLapps(tot,std,lap){
  lap=lap||0;
  if(!(std>0)||tot<=std+1e-9||lap>=std)return 0;
  return Math.ceil((tot-lap)/(std-lap)-1e-9)-1;
}
function withLap(net,d,bl,lz){const lp=lappLen(d,lz);return net+nbLapps(net,bl,lp)*lp;}
// positions des barres (cm) : le reste est partagé entre les deux bords, chaque bord garde au plus un demi-espacement
function barPos(dim,cov,t){const n=nbBarsInDim(dim,t,cov),r=Math.max(0,dim-2*cov-(n-1)*t)/2,o=[];for(let i=0;i<n;i++)o.push(dim-2*cov<=0?dim/2:cov+r+i*t);return o;}
// épingles : n par m² au moins, en quinconce régulière, chacune sur le croisement de barres le plus proche
function epOf(sec){return{d:gi(sec+'-cd')||8,n:Math.max(1,gv(sec+'-ep')||4)};}
function epGrid(dim,H,n){const r=Math.max(1,Math.ceil(H/(100/Math.sqrt(n))-1e-9)),c=Math.max(1,Math.ceil(n*dim*H/1e4/r-1e-9));return{r:r,c:c,nb:r*c};}
// chaises : une par m² environ, jamais moins de 2 par sens, jamais dans l'ouverture du tampon
const CH_M=15;
function chAxe(dim){if(dim<=2*CH_M)return[dim/2];const n=Math.max(2,Math.ceil((dim-2*CH_M)/100-1e-9)+1),o=[];for(let i=0;i<n;i++)o.push(CH_M+i*(dim-2*CH_M)/(n-1));return o;}
function chPos(L,l,op,xs,ys){const o=[];(xs||chAxe(L)).forEach(x=>(ys||chAxe(l)).forEach(y=>{if(!(op&&op.w&&Math.abs(x-op.x)<op.w/2&&Math.abs(y-op.y)<op.h/2))o.push([x,y]);}));return o;}
// hauteur entre les deux nappes = épaisseur - enrobages - 4 lits de barres (cm)
function chH(e,cov,dx,dy){return Math.max(0,e-2*cov-2*(dx+dy)/10);}
function chRond(R){return chPos(2*R,2*R).filter(q=>Math.hypot(q[0]-R,q[1]-R)<=R-CH_M+1e-6);}
const CH_TOP=30,CH_PIED=10;
function chRow(name,key,pos,h,d){d=d||(h<=20?10:12);const len=(2*h+CH_TOP+2*CH_PIED)/100;return{elem:name+' chaises Ø'+d,d:d,nb:pos.length,len:len,kg:wt(d,pos.length*len),det:pos.length+' chaises, h='+h.toFixed(1)+' cm',key:key,sh:['ch',CH_PIED,h,CH_TOP,h,CH_PIED]};}
const hk=d=>hookLen(d,S.hookType)*100;
function cadreL(a,b,cov,d){const ai=a-2*cov,bi=b-2*cov;return withLap(2*(ai+bi)/100+2*hookLen(d,'135'),d,S.barLen,S.lappZone);}
function wt(d,len){return(RW[d]||0)*Math.max(0,len);}
// القنطار في الورشة بعدد الأسياخ لا بالميزان (المسير، 31/12/2026: قطر 12 = 9 أسياخ، قطر 10 = 12، قطر 8 = 20، بطول 12 م). لطول آخر: نفس مجموع الأمتار
var SITE_Q={8:20,10:12,12:9};
function autoBar(d,bl){bl=bl||S.barLen||12;return SITE_Q[d]?SITE_Q[d]*12/bl:100/((RW[d]||0.5)*bl);}
function barTx(x){return String(+(+x).toFixed(1)).replace('.',',');}
function lapTxt(){return {I:'40Ø',II:'50Ø',III:'60Ø'}[S.lappZone]||'50Ø';}

// ---- OPTIMISATION COUPAGE ----
const pcs=r=>r.parts||[{len:r.len,qty:r.nb}];
function optimCut(pieces,bl){
  const all=[];
  pieces.forEach(p=>{
    const len=+p.len,q=Math.round(+p.qty);
    if(!(len>0)||!isFinite(len)||!(q>0)||!isFinite(q))return;
    // pièce plus longue que la barre : barres entières + le reste (les recouvrements sont déjà dans len)
    const full=len>bl+1e-6?Math.ceil(len/bl-1e-6)-1:0,rest=len-full*bl;
    for(let i=0;i<q;i++){for(let k=0;k<full;k++)all.push(bl);all.push(rest);}
  });
  all.sort((a,b)=>b-a);
  const bars=[];
  let k=0,prev=NaN; // نفس نتيجة البحث من البداية: القطعة المساوية للسابقة لا يمكن أن تدخل سيخاً رفضها من قبل
  all.forEach(pc=>{
    if(pc!==prev){k=0;prev=pc;}
    while(k<bars.length&&bars[k].rem<pc-.001)k++;
    if(k<bars.length){const b=bars[k];b.cuts.push(pc);b.rem-=pc;}
    else bars.push({cuts:[pc],rem:Math.max(0,bl-pc)});
  });
  const tw=bars.reduce((s,b)=>s+b.rem,0);
  return{bars,total:bars.length,waste:tw,wPct:bars.length?tw/(bars.length*bl)*100:0,totLen:all.reduce((s,l)=>s+l,0)};
}

// ---- AI ASSISTANT (LOCAL — ZERO API) ----
const AI_KB = {
  // Formules
  'enrobage':['L\'enrobage (couverture) recommandé selon DTR BC 2.41:','• Structures enterrées / hydrauliques: 40–50 mm','• Structures extérieures: 30–40 mm','• Structures intérieures abritées: 20–30 mm'],
  'recouvrement':['Longueur de recouvrement (50Ø):','• Ø8: 40 cm','• Ø10: 50 cm','• Ø12: 60 cm','• Ø14: 70 cm','• Ø16: 80 cm','Formule: l₀ = α₁ × α₆ × lb,rqd ≥ l₀,min (EN 1992)'],
  'crochet':['Types de crochets (DTR BC 2.41):','• 90°: r_min + 12Ø (usage courant)','• 135°: r_min + 10Ø (cadres/étriers)','• 180°: π×r_min + 4Ø (usage spécial)','r_min = 3Ø pour Ø≤16mm, 4Ø pour Ø>16mm'],
  'cadre':['Les cadres/étriers servent à:','• Lier les 2 nappes d\'armature','• Reprendre les efforts tranchants','• Maintenir les barres en position','Espacement cadres: généralement Ø×25 ou e/3'],
  'nappe':['1 nappe: armature simple (dalles légères, petits murs)','2 nappes: armature double (réservoirs, murs sous pression, H>2m)','La 2ème nappe augmente la résistance de 40-60%'],
  'dalle':['Dalle/Plancher BA:','• Épaisseur min: L/30 (dalle sur 2 appuis), L/40 (continuous)','• Armature principale: dans le sens court','• Armature répartition: ≥ 20% de l\'armature principale','• Ratio normal: 80-150 kg acier/m³ béton'],
  'regard':['Regard de visite (chambre de visite):','• Dimensions courantes: 0.8×0.8m à 1.5×1.5m','• Épaisseur mur min: 15 cm (DTR)','• 2 nappes recommandées pour H>1.5m','• Classe de charge: selon trafic (C250/D400)'],
  'reservoir':['Réservoir BA:','• Épaisseur mur min: 20 cm pour H≤3m','• 2 nappes obligatoires','• Enrobage: 40 mm min (zone humide)','• Étanchéité: adjuvant + revêtement intérieur','• Ratio acier: 100-200 kg/m³ béton'],
  'tampon':['Tampon fonte (Ø D400):','• Classe B125: 12,5 tonnes (trottoirs, parkings)','• Classe C250: 25 tonnes (caniveaux, bords de chaussée)','• Classe D400: 40 tonnes (voirie standard)','• Classe E600: 60 tonnes (quais/ports)','• Ø intérieur libre courant: 600 mm','• L\'encadrement BA doit dépasser de 15 cm de chaque côté'],
  'bassin':['Bassin de décantation:','• Temps de séjour: 2h min pour eaux usées','• Hauteur utile: 1.5m-3.0m','• Pente radier: 1-2% vers la sortie','• Cloisons: améliorent l\'efficacité de 30-40%','• 2 nappes + enrobage 50mm'],
  'dn':['Désignation des tuyaux:','• DN = Diamètre Nominal (mm)','• DN100: eaux pluviales, branchements','• DN200-300: collecteurs secondaires','• DN400-600: collecteurs principaux','• DN800-1200: émissaires/grands collecteurs'],
  'coupage':['Plan de coupage (optimisation):','• Algorithme bin-packing (le meilleur d\'abord)','• Objectif: minimiser le chutage (hors)','• Hors acceptable: <5%','• Longueur standard: 6m ou 12m selon chantier','• Toujours acheter +5% pour imprévus'],
  'quintal':['Conversion:','• Au poids : 1 quintal = 100 kg','• Au chantier, barres de 12 m : Ø8 = 20, Ø10 = 12, Ø12 = 9 barres','• En barres de 6 m : Ø8 = 40, Ø10 = 24, Ø12 = 18 barres'],
  'beton':['Béton armé - compositions courantes:','• B25 (FC25): dosage 350 kg/m³ ciment','• Rapport E/C: ≤0.45 (hydraulique), ≤0.55 (courant)','• Granulats max: 25mm (murs min), 20mm (dalles)','• Vibration: aiguille Ø50mm, toutes les 30 secondes','• Cure: 7 jours min (humide ou curing compound)'],
  'coulage':['Ordre de coulage recommandé:','1. Béton de propreté (5-10 cm)','2. Radier/Fondation','3. Murs (par passes de 50 cm)','4. Dalle de couverture','Délai entre étapes: 24-48h min'],
  'ferraillage':['Plan de ferraillage comprend:','• Position et Ø de chaque barre','• Espacements (entr\'axe)','• Longueurs avec crochets et recouvrements','• Désignation (ex: T10-15 = HA Ø10 esp. 15cm)'],
  'default':['Je peux vous aider sur:','• Enrobage, crochets, recouvrements','• Dimensionnement: dalles, murs, regards, réservoirs','• Ferraillage, plan de coupage','• Béton: composition, coulage, cure','• Tampon, DN des tuyaux','Posez votre question en français ou en arabe']
};

function aiAnswer(q){
  q=(q||'').toLowerCase().trim();
  if(!q)return AI_KB.default;
  const map={
    'enrobage':['enrobag','تغطية','couverture','cover'],
    'recouvrement':['recouvrement','recouv','تشابك','jonction','lapp'],
    'crochet':['crochet','خطاف','hook','90','135','180'],
    'cadre':['cadre','étrier','epingle','اعلاق','كادر'],
    'nappe':['nappe','طبقة','layer'],
    'dalle':['dalle','plancher','بلاطة','slab'],
    'regard':['regard','مشعب','chambre de visite'],
    'reservoir':['reservoir','خزان','réservoir'],
    'tampon':['tampon','fonte','avaloir','بلوعة','d400','c250'],
    'bassin':['bassin','حوض','décantation','decantation'],
    'dn':['dn','tuyau','pipe','أنبوب','diamètre nominal'],
    'coupage':['coupage','coupe','قص','chutage','hors'],
    'quintal':['quintal','قنطار','كيلو','kg/bar','barre'],
    'beton':['béton','beton','خرسانة','fc25','b25','dosage','ciment'],
    'coulage':['coulage','صب','vibr','cure'],
    'ferraillage':['ferraillage','تسليح','plan de ferr'],
  };
  for(const[key,kws]of Object.entries(map)){
    if(kws.some(k=>q.includes(k)))return AI_KB[key];
  }
  // nombre/calcul quick
  if(/\d/.test(q)&&(q.includes('ø')||q.includes('phi')||q.includes('diam'))){
    const m=q.match(/(\d+)/g);
    const d=m?+m[0]:10;
    return[
      `Ø${d} — données techniques:`,
      `• Poids: ${RW[d]||'?'} kg/m`,
      `• Crochet 90°: ${hookLen(d,'90').toFixed(3)} m`,
      `• Recouvrement 50Ø: ${lappLen(d,'II').toFixed(3)} m`,
      `• Barres/quintal (6m): ${barTx(autoBar(d,6))}`,
      `• Barres/quintal (12m): ${barTx(autoBar(d,12))}`,
    ];
  }
  return AI_KB.default;
}

// ============================================================
// STATE
// ============================================================
var S={
  barLen:12,unit:'q',cover:30,dens:2500,lappZone:'II',hookType:'90',
  layers:{resR:{m:2},bsn:{m:2}},holes:{},hands:2,iwCount:0,
  dtPos:'c',dtLev:4,dtRen:true,regPos:'c',regHands:2,potShape:'rect',barMode:'12',corner:'15',
  scenes:{},renderers:{},cameras:{},dirty:{},fit:{}
};

const DT_TAMP={
  'c600c':{type:'circ',d:600,info:'Ø600mm — C250 — 25 tonnes'},
  'c600d':{type:'circ',d:600,info:'Ø600mm — D400 — 40 tonnes — EN124 — voirie lourde'},
  'c800d':{type:'circ',d:800,info:'Ø800mm — D400 — 40 tonnes'},
  'r850':{type:'rect',w:850,h:850,info:'850×850mm — D400 — 40 tonnes — regard de visite'},
  'cust':{type:'circ',d:600,info:'أبعاد مخصصة'},
};
function getDTDims(){
  const v=gc('dt-type');const d=DT_TAMP[v];
  if(!d)return{type:'circ',w:60,h:60};
  if(v==='cust')return gc('dt-tsh')==='rect'?{type:'rect',w:gv('dt-tw')/10,h:gv('dt-th')/10}:{type:'circ',w:gv('dt-tw')/10,h:gv('dt-tw')/10};
  if(d.type==='rect')return{type:'rect',w:d.w/10,h:d.h/10};
  return{type:'circ',w:d.d/10,h:d.d/10};
}
function updDTInfo(){
  const v=gc('dt-type');const d=DT_TAMP[v];
  if(d)document.getElementById('dt-tinfo').textContent=d.info;
  document.getElementById('dt-cust').style.display=v==='cust'?'block':'none';
  document.getElementById('dt-thw').style.display=gc('dt-tsh')==='rect'?'block':'none';
  upd3d('dtamp');updDTPrev();
}
function setDTPos(v,el){tBtn(el);S.dtPos=v;document.getElementById('dt-off').style.display=v==='o'?'grid':'none';upd3d('dtamp');}
function setDTLev(v,el){tBtn(el);S.dtLev=v;upd3d('dtamp');}
function setDTRen(v,el){tBtn(el);S.dtRen=v;document.getElementById('dt-ren-wrap').style.display=v?'block':'none';}
function updDTPrev(){
  const L=gv('dt-L'),l=gv('dt-l'),e=gv('dt-e');
  const td=getDTDims(),net=(L*l-(td.type==='circ'?Math.PI/4*td.w*td.w:td.w*td.h))*e/1e6;
  const el=document.getElementById('dt-prev');if(!el)return;
  const F=CUR_LANG==='fr';
  el.innerHTML=`${F?'Dalle':'البلاطة'}: <b style="color:var(--ac)">${tr(L+'×'+l+' cm')}${F?', e = ':'، السمك '}${tr(e+' cm')}</b><br>
  ${F?'Tampon':'الغطاء'}: <b style="color:var(--a2)">${td.type==='circ'?tr('Ø'+td.w*10+' mm'):tr(td.w*10+'×'+td.h*10+' mm')}</b><br>
  ${F?'Volume net':'الحجم الصافي'}: <b style="color:var(--gr)">${net.toFixed(4)} m³</b><br>
  ${F?'Poids':'الوزن'}: <b style="color:var(--gr)">${(net*S.dens).toFixed(0)} kg</b>`;
  virg(el);
}
var LAST_CALC=null; // {label, conc, steel, sec}
var diamManual={}; DIAMS.forEach(d=>diamManual[d]=null);

// ============================================================
// CLOCK & HELPERS
// ============================================================
// clock managed in DOMContentLoaded only
const gv=id=>parseFloat(document.getElementById(id)?.value)||0;
const gi=id=>parseInt(document.getElementById(id)?.value)||0;
const gc=id=>document.getElementById(id)?.value||'';
function getBar(d){return diamManual[d]||autoBar(d);}
function qkg(d){return getBar(+d)*S.barLen*(RW[d]||0);} // الوزن الحقيقي بالكيلو لقنطار الورشة
function rowsQ(rows){return rows.reduce(function(a,r){return a+r.kg/qkg(r.d);},0);}
function itemQ(it){var a=0;if(!it.p)return it.kg/100;Object.keys(it.p).forEach(function(d){it.p[d].forEach(function(x){a+=x[0]*x[1]*RW[d]/qkg(d);});});return a;} // سطر كُتب باليد بلا أقطار: 100 كغ
// calcul direct pendant la saisie : ni message, ni changement d'onglet, ni saut de la page
var LIVE=false;
function showToast(m){
  if(LIVE){S.err=S.err||m;return;}
  document.querySelectorAll('.toast').forEach(x=>x.remove());
  const t=document.createElement('div');
  t.style.cssText='position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 20px;border-radius:6px;font-weight:700;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.3);font-family:Plex Ar,sans-serif;font-size:.88rem';
  t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2400);
}

// ============================================================
// SETTINGS
// ============================================================
function setBarLen(v,el){
  tBtn(el);S.barMode=String(v);
  document.getElementById('custLW').style.display=v==='c'?'block':'none';
  newBarLen(v==='c'?(parseFloat(document.getElementById('custL').value)||12):v);
}
// une valeur manuelle « barres/quintal » ne vaut que pour la longueur où elle a été saisie
function newBarLen(L){if(L!==S.barLen)DIAMS.forEach(d=>diamManual[d]=null);S.barLen=L;rebuildDT();}
function setCustL(){var v=parseFloat(document.getElementById('custL').value);if(v>=1&&v<=20)newBarLen(v);}
function setCov(v,el){tBtn(el);S.cover=v;}
function setUnit(v,el){tBtn(el);S.unit=v;}
function setLZ(v,el){tBtn(el);S.lappZone=v;}
function setCorner(v,el){tBtn(el);S.corner=v;}
function setHook(v,el){
  tBtn(el);S.hookType=v;hookInfo();
}
function hookInfo(){
  const info={ar:{
    '90':'خطاف 90°: 3Ø (≤Ø16) + 12Ø — الأكثر استخداماً',
    '135':'خطاف 135°: 3Ø + 10Ø',
    '180':'خطاف 180°: نصف دائرة + 4Ø'},fr:{
    '90':'Crochet 90° : 3Ø (≤Ø16) + 12Ø — le plus courant',
    '135':'Crochet 135° : 3Ø + 10Ø',
    '180':'Crochet 180° : demi-cercle + 4Ø'}};
  document.getElementById('hook-info').textContent=info[CUR_LANG][S.hookType];
}
function epWrap(sec,n){var w=document.getElementById(sec+'-ep-wrap');if(w)w.style.display=n===2?'':'none';}
function setLay(sec,part,n,el){
  tBtn(el);
  if(!S.layers[sec])S.layers[sec]={};
  S.layers[sec][part]=n;
  if(part==='mur'||part==='m')epWrap(sec,n);
  if(sec==='dtamp'&&part==='m'){
    document.getElementById('dt-chair-wrap').style.display=n===2?'block':'none';
  }
}
function setH(sec,n,el){tBtn(el);var k=grab(sec+'-hui');S.holes[sec]=n;renderHUI(sec,n);applyAllInputs(k);upd3d(sec);}
function grab(id){var d={};document.querySelectorAll('#'+id+' input,#'+id+' select').forEach(function(e){d[e.id]=e.value;});return d;}
function setHands(n,el){tBtn(el);S.hands=n;document.getElementById('tamp-hw').style.display=n>0?'block':'none';}
function setIW(n,el){tBtn(el);var k=grab('bsn-iwui');S.iwCount=n;renderIWUI(n);applyAllInputs(k);upd3d('bsn');}
function tBtn(el){el.parentElement.querySelectorAll('.tb').forEach(b=>b.classList.remove('on'));el.classList.add('on');}

function rebuildDT(){
  const tb=document.getElementById('dtb');if(!tb)return;tb.innerHTML='';
  DIAMS.forEach(d=>{
    const a=100/(RW[d]*S.barLen),v=getBar(d);
    const tr=document.createElement('tr');
    tr.innerHTML=`<td><span class="badge bb2">Ø${d}</span></td><td>${RW[d]||'—'}</td><td style="color:var(--t2)">${barTx(a)}</td>
    <td><input type="text" inputmode="decimal" class="fi" value="${barTx(v)}" aria-label="Ø${d}"
    onchange="setQBar(${d},this.value)"></td><td><bdi>${qkg(d).toFixed(1).replace('.',',')}</bdi></td>`;
    tb.appendChild(tr);
  });
}
function setQBar(d,x){var v=CALC.num(x);diamManual[d]=v>0&&v<2000?v:null;rebuildDT();if(RECAP_ITEMS.length)renderRecap();}
function resetDT(){DIAMS.forEach(d=>diamManual[d]=null);rebuildDT();}

// HOLES UI
function renderHUI(sec,n){
  const el=document.getElementById(sec+'-hui');if(!el)return;
  el.innerHTML='';
  const pipes=['DN100','DN150','DN200','DN250','DN300','DN400','DN500','DN600','DN800','DN1000','DN1200'];
  for(let i=1;i<=n;i++){
    const d=document.createElement('div');
    d.style.cssText='background:var(--bg3);border-radius:5px;padding:8px;margin-top:5px';
    d.innerHTML=`<div class="sstl" style="margin-bottom:6px">Tuyau ${i}</div>
    <div class="g2">
      <div class="fg"><label class="fl">Paroi</label><select class="fs" id="${sec}-h${i}w" onchange="upd3d('${sec}')">
        ${['Face avant','Face arrière','Face droite','Face gauche'].map((f,k)=>`<option value="${f}"${k===i-1?' selected':''}>${f}</option>`).join('')}
      </select></div>
      <div class="fg"><label class="fl">DN pipe</label><select class="fs" id="${sec}-h${i}d" onchange="upd3d('${sec}')">
        ${pipes.map(p=>`<option>${p}</option>`).join('')}
      </select></div>
      <div class="fg"><label class="fl">Fil d'eau / radier (cm)</label><input type="number" class="fi" id="${sec}-h${i}h" value="20" oninput="upd3d('${sec}')"></div>
    </div>`;
    el.appendChild(d);
  }
  if(READY)trStatic(CUR_LANG);
}
function renderIWUI(n){
  const el=document.getElementById('bsn-iwui');if(!el)return;el.innerHTML='';
  for(let i=1;i<=n;i++){
    const d=document.createElement('div');
    d.style.cssText='background:var(--bg3);border-radius:5px;padding:8px;margin-top:5px';
    d.innerHTML=`<div class="sstl" style="margin-bottom:5px">Cloison ${i}</div>
    <div class="g2">
      <div class="fg"><label class="fl">Direction</label><select class="fs" id="bsn-iw${i}d" onchange="upd3d('bsn')"><option value="T">Transversale</option><option value="L">Longitudinale</option></select></div>
      <div class="fg"><label class="fl">Ép. (cm)</label><input type="number" class="fi" id="bsn-iw${i}e" value="20" oninput="upd3d('bsn')"></div>
      <div class="fg"><label class="fl">Ouv. basse (cm)</label><input type="number" class="fi" id="bsn-iw${i}o" value="20" oninput="upd3d('bsn')"></div>
    </div>`;
    el.appendChild(d);
  }
  if(READY)trStatic(CUR_LANG);
}

// ============================================================
// RESULTS RENDERER
// ============================================================
var READY=false;
var RES={}; // dernier résultat de chaque page (pour réafficher après un changement de langue)
function renderRes(sec,data){
  RES[sec]={data:data,verif:window.ACIER?ACIER.verif(sec):[]};
  if(!LIVE||(LAST_CALC&&LAST_CALC.sec===sec))LAST_CALC={label:data.label||sec,conc:data.conc||0,steel:data.steel||0,sec:sec};
  showRes(sec);if(sec==='reg'&&window.CHANTIER&&CHANTIER.ouverte())CHANTIER.force();if(!LIVE)autoSave();
}
function showRes(sec){
  document.getElementById('sec-'+sec).classList.add('done');
  const {conc,steel,rows,extra,ded}=RES[sec].data;
  const el=document.getElementById(sec+'-ro');if(!el)return;
  const byD={};
  rows.forEach(r=>{if(!byD[r.d])byD[r.d]={kg:0,nb:0,p:[]};byD[r.d].kg+=r.kg;byD[r.d].nb+=r.nb;byD[r.d].p.push(...pcs(r));});
  let dRows='';
  Object.keys(byD).sort((a,b)=>+a-+b).forEach(d=>{
    const bars=optimCut(byD[d].p,S.barLen).total,bpq=getBar(+d);
    dRows+=`<tr><td><span class="badge bb2">Ø${d}</span></td><td>${byD[d].nb}</td><td>${byD[d].kg.toFixed(2)}</td>
    <td class="hi">${(byD[d].kg/qkg(d)).toFixed(3)}</td><td>${bars} ${t('coup_bar_std')} ≈ <b>${(bars/bpq).toFixed(2)}</b> ${t('res_quintal')}</td></tr>`;
  });
  const detRows=rows.map((r,i)=>`<tr>
    <td style="text-align:start">${ACIER.rep(r.key)} <bdi>${tr(r.elem)}</bdi></td>
    <td><span class="badge bb2">Ø${r.d}</span></td>
    <td>${r.nb}</td>
    <td>${r.len.toFixed(3)}</td>
    <td>${(r.nb*r.len).toFixed(2)}</td>
    <td class="hi">${r.kg.toFixed(3)}</td>
    <td class="sm"><bdi>${tr(r.det||'')}</bdi></td>
  </tr>`).join('');
  const cKg=`<div class="rc"><div class="rv">${steel.toFixed(1)}</div><div class="ru">${t('res_kg')}</div><div class="rl">${t('res_steel_kg')}</div></div>`;
  const cQ=`<div class="rc"><div class="rv">${rowsQ(rows).toFixed(3)}</div><div class="ru">${t('res_quintal')}</div><div class="rl">${t('res_steel_q')}</div></div>`;
  const dd=[];
  if(ded&&ded.o>0)dd.push(t('ded_o')+' <bdi>'+ded.o.toFixed(3)+' m³</bdi>');
  if(ded&&ded.h>0)dd.push(t('ded_h')+' <bdi>'+ded.h.toFixed(3)+' m³</bdi>');
  el.innerHTML=`
  <div class="rgrid">
    <div class="rc"><div class="rv">${conc.toFixed(3)}</div><div class="ru">m³</div><div class="rl">${t('res_conc')}</div></div>
    ${S.unit==='q'?cQ+cKg:cKg+cQ}
    <div class="rc"><div class="rv">${conc>0?(steel/conc).toFixed(1):'—'}</div><div class="ru">kg/m³</div><div class="rl">${t('res_ratio')}</div></div>
    ${extra?`<div class="rc"><div class="rv">${extra.v}</div><div class="ru">${tr(extra.u)}</div><div class="rl">${tr(extra.l)}</div></div>`:''}
  </div>
  <div class="gbox">${t('res_incl')} <bdi>${S.hookType}°</bdi> · ${t('res_incl2')} <bdi>${lapTxt()}</bdi> · <bdi>${tr('Enrobage '+S.cover+' mm')}</bdi> · ${t('cfg_bar_len')}: ${S.barLen}${dd.length?'<br>'+t('ded_t')+' '+dd.join(' · '):''}</div>
  ${window.ACIER?ACIER.apres(sec):''}
  <div class="card"><div class="ct">${t('res_by_diam')}</div>
  <div style="overflow-x:auto"><table class="rt"><thead><tr><th>Ø</th><th>${t('res_nb')}</th><th>${t('res_kg')}</th><th>${t('res_quintal')}</th><th>${t('res_buy')}</th></tr></thead>
  <tbody>${dRows}</tbody>
  <tfoot><tr style="background:rgba(17,17,17,.07)">
    <td colspan="2" style="font-weight:700;color:var(--ac)">${t('res_total')}</td>
    <td class="hi">${steel.toFixed(2)}</td>
    <td class="hi">${rowsQ(rows).toFixed(3)}</td>
    <td style="color:var(--t2)">${t('res_weight_conc')}: <bdi>${(conc*S.dens).toFixed(0)} kg</bdi></td>
  </tr></tfoot></table></div></div>
  <div class="card"><div class="ct">${t('res_detail')}</div>
  <div style="overflow-x:auto"><table class="rt"><thead><tr><th>${t('res_elem')}</th><th>Ø</th><th>${t('res_nb')}</th><th>${t('res_len_bar')}</th><th>${t('res_total_len')}</th><th>${t('res_kg')}</th><th>${t('res_notes')}</th></tr></thead>
  <tbody>${detRows}</tbody></table></div></div>`;
  virg(el);
}

// coupe et vue en plan : même dessin que l'export AutoCAD
function drawPlan(sec){var el=document.getElementById(sec+'-fs');if(el&&window.CalcDXF)el.innerHTML=CalcDXF.svg(sec);}

// CUTTING PLAN
function renderCoupage(sec,rows){if(RES[sec])RES[sec].cut=rows;showCoupage(sec);}
function etiqP(c,bl,r){const k=r&&r.length<4?r.join('·'):'';return c/bl<.13?(r?r[0]:''):c.toFixed(2)+(k&&c/bl>k.length*.035+.1?'<i>'+k+'</i>':'');}
function showCoupage(sec){
  const el=document.getElementById(sec+'-co'),rows=RES[sec]&&RES[sec].cut;if(!el||!rows)return;
  const bl=S.barLen;
  let html=`<div class="card"><div class="ct">${t('coup_title')} — <bdi>${bl} m</bdi></div>
  <div class="ibox">${t('coup_info')}</div>`;
  const byD={};
  rows.forEach(r=>{if(!byD[r.d])byD[r.d]=[];byD[r.d].push(r);});
  Object.keys(byD).sort((a,b)=>+a-+b).forEach(d=>{
    const items=byD[d],rep={}; // longueur -> repères des pièces
    items.forEach(it=>{const n=ACIER.code(it.key);pcs(it).forEach(q=>{const k=(+q.len).toFixed(3);(rep[k]=rep[k]||[]).includes(n)||rep[k].push(n);});});
    const opt=optimCut(items.flatMap(pcs),bl);
    html+=`<div style="margin-bottom:20px">
      <div style="font-weight:700;color:var(--a2);margin-bottom:8px">
        Ø${d} — <span style="color:var(--gr)">${opt.total} ${t('coup_bar_std')}</span> | 
        ${t('coup_waste')}: <span style="color:${opt.wPct>10?'var(--rd)':'var(--gr)'}"> <bdi>${opt.waste.toFixed(2)} m (${opt.wPct.toFixed(1)}%)</bdi></span> |
        ${t('coup_waste_kg')}: <span style="color:var(--rd)"><bdi>${wt(+d,opt.waste).toFixed(2)} kg</bdi></span>
      </div>`;
    // barres identiques regroupées : « n × [découpe] »
    const grp={};
    opt.bars.forEach(b=>{const k=b.cuts.map(c=>c.toFixed(3)).join('+');(grp[k]=grp[k]||{n:0,b:b}).n++;});
    const gl=Object.values(grp),show=gl.slice(0,12);
    show.forEach(g=>{
      html+=`<div style="font-size:.8rem;color:var(--t2);margin-bottom:2px"><b><bdi dir="ltr">${g.n} ×</bdi></b></div><div class="cbar" dir="ltr">`;
      g.b.cuts.forEach(c=>{html+=`<div class="cp" style="flex:${c} 1 0;background:${rep[c.toFixed(3)]?ACIER.coul(rep[c.toFixed(3)][0]):'#333'}">${etiqP(c,bl,rep[c.toFixed(3)])}</div>`;});
      if(g.b.rem>0.01)html+=`<div class="cw" style="flex:${g.b.rem} 1 0">${g.b.rem.toFixed(2)}</div>`;
      html+=`</div>`;
    });
    if(gl.length>show.length)html+=`<div style="font-size:.8rem;color:var(--t2);padding:4px 0">+ ${gl.slice(12).reduce((a,g)=>a+g.n,0)} ${t('coup_bar_std')}</div>`;
    html+=`<div style="overflow-x:auto;margin-top:10px"><table class="rt" style="font-size:.76rem">
      <thead><tr><th>${t('res_elem')}</th><th>${t('coup_pieces')}</th><th>${t('coup_len_piece')}</th><th>${t('coup_per_bar')}</th><th>${t('coup_needed')}</th></tr></thead><tbody>`;
    items.forEach(it=>{
      const long=it.len>bl+1e-6;
      html+=`<tr><td style="text-align:start">${ACIER.rep(it.key)} <bdi>${tr(it.elem)}</bdi></td><td>${it.nb}</td><td>${it.len.toFixed(3)}</td><td>${long?'<bdi>1 / '+Math.ceil(it.len/bl-1e-6)+'</bdi>':Math.floor(bl/it.len+1e-6)}</td><td class="hi">${optimCut(pcs(it),bl).total}</td></tr>`;
    });
    html+=`</tbody></table></div></div>`;
  });
  el.innerHTML=html+`</div>`+ACIER.faconnage(rows);
  virg(el);
}

// COULAGE
function renderCoulage(sec,parts,conc){if(RES[sec])RES[sec].coul={parts:parts,conc:conc};showCoulage(sec);}
function showCoulage(sec){
  const el=document.getElementById(sec+'-coul-o'),c=RES[sec]&&RES[sec].coul;if(!el||!c)return;
  const rows=c.parts.map((p,i)=>`<tr><td><span class="badge bo2">${i+1}</span></td><td>${tr(p.nom)}</td><td>${p.vol.toFixed(3)}</td><td style="font-size:.75rem;color:var(--t2)">${tr(p.note)}</td></tr>`).join('');
  el.innerHTML=`<div class="card"><div class="ct">${t('coul_title')}</div>
  <div style="overflow-x:auto"><table class="rt"><thead><tr><th>${t('coul_phase')}</th><th>${t('coul_elem')}</th><th>m³</th><th>${t('coul_notes')}</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr style="background:rgba(17,17,17,.07)"><td colspan="2" class="hi">${t('coul_total')}</td><td class="hi">${c.conc.toFixed(3)}</td><td style="color:var(--t2)">${t('coul_weight')}: <bdi>${(c.conc*S.dens).toFixed(0)} kg</bdi></td></tr></tfoot>
  </table></div>
  <div style="margin-top:11px;background:var(--bg3);border-radius:6px;padding:11px;font-size:.8rem;color:var(--t2);line-height:1.85">
    <b style="color:var(--a2)">${t('coul_tips')}</b><br>${t('coul_tip_list')}
  </div></div>`;
  virg(el);
}

// ============================================================
// PLAN DRAWINGS (Canvas 2D)
// ============================================================
function initCv(id,h){
  const cv=document.getElementById(id);if(!cv)return null;
  const W=Math.max(680,cv.offsetWidth);cv.width=W;cv.height=h||460;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,h||460);
  return{ctx,W,H:h||460};
}
function drawHdr(ctx,W,txt){
  ctx.fillStyle='#111111';ctx.font='bold 12px Plex Ar,sans-serif';ctx.textAlign='center';
  ctx.fillText(txt,W/2,19);
  ctx.strokeStyle='#777777';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(20,27);ctx.lineTo(W-20,27);ctx.stroke();
}
function titleBlock(ctx,W,H){
  ctx.strokeStyle='#aaa';ctx.lineWidth=.7;ctx.strokeRect(W-118,H-46,110,38);
  ctx.fillStyle='#555';ctx.font='8px Plex Ar';ctx.textAlign='center';
  ctx.fillText('EGTPH — Oued Sly, Chlef',W-63,H-30);
  ctx.fillText('Calcul technique',W-63,H-17);
}

function drawCoffrage(cvId,p){
  const{L,l,H,e,ef,title}=p;
  const res=initCv(cvId,360);if(!res)return;
  const{ctx,W,H:CH}=res;
  drawHdr(ctx,W,title||'Plan de coffrage');
  const Lo=L+2*e,Ht=H+(ef||0);
  const sc=Math.min((W-100)/Lo,(CH-80)/Ht);
  const ox=52,oy=36;
  ctx.fillStyle='#c8bfaa';ctx.fillRect(ox,oy,Lo*sc,Ht*sc);
  ctx.fillStyle='#ddeeff';ctx.fillRect(ox+e*sc,oy,L*sc,H*sc);
  if(ef){ctx.fillStyle='#b8ae98';ctx.fillRect(ox,oy+H*sc,Lo*sc,ef*sc);}
  ctx.strokeStyle='#5a3a10';ctx.lineWidth=2.5;ctx.strokeRect(ox,oy,Lo*sc,Ht*sc);
  ctx.strokeStyle='#888';ctx.lineWidth=1;ctx.strokeRect(ox+e*sc,oy,L*sc,H*sc);
  // hatching
  ctx.save();ctx.strokeStyle='rgba(80,50,20,.3)';ctx.lineWidth=.6;
  for(let x=ox;x<ox+e*sc;x+=5){ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x,oy+Ht*sc);ctx.stroke();}
  for(let x=ox+Lo*sc-e*sc;x<=ox+Lo*sc;x+=5){ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x,oy+Ht*sc);ctx.stroke();}
  if(ef){for(let x=ox;x<=ox+Lo*sc;x+=5){ctx.beginPath();ctx.moveTo(x,oy+H*sc);ctx.lineTo(x,oy+Ht*sc);ctx.stroke();}}
  ctx.restore();
  // dimensions
  ctx.fillStyle='#222';ctx.font='bold 10px Plex Ar';ctx.textAlign='center';
  ctx.fillText('Lo='+Lo+' cm',ox+Lo*sc/2,oy+Ht*sc+16);
  ctx.save();ctx.translate(ox-16,oy+H*sc/2);ctx.rotate(-Math.PI/2);ctx.fillText('H='+H+' cm',0,0);ctx.restore();
  ctx.fillText('e='+e,ox+e*sc/2,oy+H*sc/2);
  if(ef)ctx.fillText('ef='+ef,ox+Lo*sc/2,oy+H*sc+ef*sc/2+4);
  // enrobage markers
  ctx.strokeStyle='#e74c3c';ctx.lineWidth=.7;ctx.setLineDash([3,2]);
  ctx.strokeRect(ox+e*sc+p.cov*sc,oy+p.cov*sc,L*sc-2*p.cov*sc,H*sc-2*p.cov*sc);
  ctx.setLineDash([]);
  ctx.fillStyle='#e74c3c';ctx.font='9px Plex Ar';
  ctx.fillText('Enrobage='+p.cov+'cm',ox+e*sc+L*sc/2,oy+p.cov*sc-3);
  titleBlock(ctx,W,CH);
}

// ============================================================
// 3D ENGINE
// ============================================================
function init3D(cid,initR){
  if(S.renderers[cid])return true;
  const con=document.getElementById(cid);if(!con)return false;
  let rnd=null;
  if(typeof THREE!=='undefined'){try{rnd=new THREE.WebGLRenderer({antialias:true});}catch(e){}}
  if(!rnd){ // pas d'internet ou pas de WebGL : message au lieu d'une boucle sans fin
    if(!con.querySelector('.no3d')){const d=document.createElement('div');d.className='no3d';d.setAttribute('data-i18n','no3d');d.textContent=t('no3d');con.appendChild(d);}
    return false;
  }
  const W=con.clientWidth||400,H=con.clientHeight||280;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0xf1f3f5);
  sc.add(new THREE.AmbientLight(0xffffff,.65));
  const dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(5,10,7);sc.add(dl);
  const dl2=new THREE.DirectionalLight(0x4488ff,.25);dl2.position.set(-5,3,-5);sc.add(dl2);
  sc.add(new THREE.GridHelper(20,30,0xb9bec4,0xdadde0));
  const cam=new THREE.PerspectiveCamera(42,W/H,.005,500);
  rnd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  rnd.setSize(W,H);con.appendChild(rnd.domElement);
  S.scenes[cid]=sc;S.renderers[cid]=rnd;S.cameras[cid]=cam;
  let drag=false,px=0,py=0,th=.75,ph=.95,r=initR||4.5,ty=0,zoomed=false;
  (S.view=S.view||{})[cid]=function(a,b,z){th=a;ph=b;if(z)zoomed=false;updC();};
  S.fit[cid]=function(y,rr){ty=y;if(!zoomed)r=rr;updC();};
  function updC(){
    cam.position.set(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph)+ty,r*Math.sin(ph)*Math.sin(th));
    cam.lookAt(0,ty,0);draw3D(cid);
  }
  updC();
  rnd.domElement.addEventListener('mousedown',e=>{drag=true;px=e.clientX;py=e.clientY;});
  window.addEventListener('mouseup',()=>drag=false);
  rnd.domElement.addEventListener('mousemove',e=>{
    if(!drag)return;th-=(e.clientX-px)*.011;ph=Math.max(.08,Math.min(Math.PI-.08,ph+(e.clientY-py)*.011));
    px=e.clientX;py=e.clientY;updC();
  });
  rnd.domElement.addEventListener('wheel',e=>{zoomed=true;r=Math.max(.3,Math.min(200,r*(1+e.deltaY*.001)));updC();e.preventDefault();},{passive:false});
  let t0=null;
  rnd.domElement.addEventListener('touchstart',e=>{if(e.touches.length===1){drag=true;px=e.touches[0].clientX;py=e.touches[0].clientY;}t0=Array.from(e.touches);});
  rnd.domElement.addEventListener('touchend',()=>{drag=false;t0=null;});
  rnd.domElement.addEventListener('touchmove',e=>{
    if(e.touches.length===1&&drag){th-=(e.touches[0].clientX-px)*.011;ph=Math.max(.08,Math.min(Math.PI-.08,ph+(e.touches[0].clientY-py)*.011));px=e.touches[0].clientX;py=e.touches[0].clientY;updC();}
    else if(e.touches.length===2&&t0&&t0.length===2){
      const d0=Math.hypot(t0[0].clientX-t0[1].clientX,t0[0].clientY-t0[1].clientY);
      const d1=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
      zoomed=true;r=Math.max(.3,Math.min(200,r*(d0/d1)));updC();t0=Array.from(e.touches);
    }
    e.preventDefault();
  },{passive:false});
  return true;
}
// une image seulement quand la vue change (au lieu d'un rendu permanent des 12 vues)
function draw3D(cid){
  if(S.dirty[cid])return;S.dirty[cid]=true;
  requestAnimationFrame(function(){S.dirty[cid]=false;const r=S.renderers[cid],con=document.getElementById(cid);if(!r||!con.clientWidth)return;
    const W=con.clientWidth,H=con.clientHeight,z=r.getSize(new THREE.Vector2());
    if(z.x!==W||z.y!==H){r.setSize(W,H);S.cameras[cid].aspect=W/H;S.cameras[cid].updateProjectionMatrix();}
    r.render(S.scenes[cid],S.cameras[cid]);});
}

function clrObjs(cid){const sc=S.scenes[cid];if(!sc)return;sc.children.filter(c=>c.userData&&c.userData.rm).forEach(c=>{sc.remove(c);if(c.geometry)c.geometry.dispose();if(c.material){if(c.material.map)c.material.map.dispose();c.material.dispose();}});draw3D(cid);}
function plate3D(cid,circ,w,h,x,y,z){ // tampon fonte
  const sc=S.scenes[cid];if(!sc)return;
  const g=circ?new THREE.CylinderGeometry(w/2,w/2,.028,48):new THREE.BoxGeometry(w,.028,h);
  const me=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0x222222}));me.position.set(x,y,z);me.userData.rm=true;sc.add(me);
}
// ============================================================
// HELPERS 3D — LABELS ET TROUS
// ============================================================
function addLabel3D(cid,text,x,y,z,color){
  // Labels via sprites canvas
  const sc2=S.scenes[cid];if(!sc2)return;
  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(0,0,0,0)';ctx.clearRect(0,0,640,128);
  ctx.fillStyle=color||'#111111';
  ctx.lineWidth=8;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.font='bold 46px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.strokeText(text,320,64);ctx.fillText(text,320,64);
  const tex=new THREE.CanvasTexture(canvas);
  const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});
  const sprite=new THREE.Sprite(mat);
  sprite.scale.set(.6,.15,1);
  sprite.position.set(x,y,z);
  sprite.userData.rm=true;
  sc2.add(sprite);
}

function addPipHole3D(cid,wall,hPos,dn,yH,Lo,lo,H,e,ef){
  // wall: 'F'=front(z+), 'B'=back(z-), 'R'=right(x+), 'L'=left(x-)
  const sc2=S.scenes[cid];if(!sc2)return;
  const r=dn/2000,yy=ef+yH/100+r; // yH = fil d'eau
  let x=hPos,z=0;const col=0x3a9bd5;
  const g=new THREE.CylinderGeometry(r,r,e+.06,28,1,true);
  const m3=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:col,side:THREE.DoubleSide}));
  if(wall==='F'||wall==='B'){z=(wall==='F'?1:-1)*(lo/2-e/2);m3.rotation.x=Math.PI/2;}
  else{z=hPos;x=(wall==='R'?1:-1)*(Lo/2-e/2);m3.rotation.z=Math.PI/2;}
  m3.position.set(x,yy,z);m3.userData.rm=true;sc2.add(m3);
  // label DN
  addLabel3D(cid,'DN'+(dn),x*1.15,yy+r+0.08,z*1.15,'#6aaaf8');
}

// une seule vue 3D, vivante : acier.js la redessine à chaque saisie dans la page ouverte
function upd3d(sec){if(sec==='dtamp')updDTPrev();if(window.ACIER)ACIER.file(sec);}
function init3DFor(sec){upd3d(sec);}

// ============================================================
// DALLE + TAMPON — CALCUL COMPLET
// ============================================================
function dtCh(L,l,cov,sp,op){return chPos(L,l,op,barPos(L,cov,sp),barPos(l,cov,sp));}
function doCalcDT(){
  if(!okInputs('dtamp'))return;
  const L=gv('dt-L'),l=gv('dt-l'),e=gv('dt-e');
  if(!L||!l||!e){showToast(t('warn_dims'));return;}
  const cov=S.cover/10;
  const bl=S.barLen,lz=S.lappZone;
  const nap=(S.layers.dtamp&&S.layers.dtamp.m)||1;
  const mD=gi('dt-md'),mS=gv('dt-ms'),rD=gi('dt-rd'),rS=gv('dt-rs');
  const td=getDTDims();
  // tampon dimensions en cm
  const tW=td.w,tH=td.h;
  // centre du tampon
  const tampCX=S.dtPos==='c'?L/2:L/2+gv('dt-ox');
  const tampCY=S.dtPos==='c'?l/2:l/2+gv('dt-oy');
  const tampRX=tW/2,tampRY=tH/2;
  if(!okTampon('dtamp',L,l,tampCX,tampCY,tampRX,tampRY))return;

  const allRows=[];

  // --- BARRES PRINCIPALES (sens L) --- position-based
  let nbMFull=0,nbMInterr=0;
  barPos(l,cov,mS).forEach(y=>{if(Math.abs(y-tampCY)<tampRY) nbMInterr++; else nbMFull++;});
  const lenMFull=withLap((L-2*cov)/100+2*hookLen(mD,S.hookType),mD,bl,lz);
  const kgMFull=wt(mD,nbMFull*nap*lenMFull);
  if(nbMFull>0) allRows.push({elem:'Barres princ. Ø'+mD+' (complètes)',d:mD,nb:nbMFull*nap,len:lenMFull,kg:kgMFull,det:'Traversent toute la dalle',key:'dal.x',sh:['U',hk(mD),L-2*cov,hk(mD)]});

  const dLeft=Math.max(0,tampCX-tampRX-2*cov)/100;
  const dRight=Math.max(0,L-(tampCX+tampRX)-2*cov)/100;
  const lenML=dLeft+2*hookLen(mD,S.hookType);
  const lenMR=dRight+2*hookLen(mD,S.hookType);
  if(nbMInterr>0){
    const kgML=wt(mD,nbMInterr*nap*lenML);
    const kgMR=wt(mD,nbMInterr*nap*lenMR);
    allRows.push({elem:'Barres princ. Ø'+mD+' côté gauche (interrompues)',d:mD,nb:nbMInterr*nap,len:lenML,kg:kgML,det:nbMInterr+' barres — tronçon gauche, crochet aux 2 bouts',key:'dal.xl',sh:['U',hk(mD),dLeft*100,hk(mD)]});
    allRows.push({elem:'Barres princ. Ø'+mD+' côté droit (interrompues)',d:mD,nb:nbMInterr*nap,len:lenMR,kg:kgMR,det:nbMInterr+' barres — tronçon droit, crochet aux 2 bouts',key:'dal.xr',sh:['U',hk(mD),dRight*100,hk(mD)]});
  }

  // --- BARRES RÉPARTITION (sens l) --- position-based
  let nbRFull=0,nbRInterr=0;
  barPos(L,cov,rS).forEach(x=>{if(Math.abs(x-tampCX)<tampRX) nbRInterr++; else nbRFull++;});
  const lenRFull=withLap((l-2*cov)/100+2*hookLen(rD,S.hookType),rD,bl,lz);
  const kgRFull=wt(rD,nbRFull*nap*lenRFull);
  if(nbRFull>0) allRows.push({elem:'Barres répart. Ø'+rD+' (complètes)',d:rD,nb:nbRFull*nap,len:lenRFull,kg:kgRFull,key:'dal.y',sh:['U',hk(rD),l-2*cov,hk(rD)]});

  const dTop=Math.max(0,tampCY-tampRY-2*cov)/100;
  const dBot=Math.max(0,l-(tampCY+tampRY)-2*cov)/100;
  const lenRT=dTop+2*hookLen(rD,S.hookType);
  const lenRB=dBot+2*hookLen(rD,S.hookType);
  if(nbRInterr>0){
    const kgRT=wt(rD,nbRInterr*nap*lenRT);
    const kgRB=wt(rD,nbRInterr*nap*lenRB);
    allRows.push({elem:'Barres répart. Ø'+rD+' côté haut',d:rD,nb:nbRInterr*nap,len:lenRT,kg:kgRT,key:'dal.yl',sh:['U',hk(rD),dTop*100,hk(rD)]});
    allRows.push({elem:'Barres répart. Ø'+rD+' côté bas',d:rD,nb:nbRInterr*nap,len:lenRB,kg:kgRB,key:'dal.yr',sh:['U',hk(rD),dBot*100,hk(rD)]});
  }

  // --- RENFORT autour du tampon ---
  if(S.dtRen){
    const rnD=gi('dt-rend'),rnNb=gi('dt-rennb');
    const extAncr=Math.max(30,lappLen(rnD,lz)*100)/100; // dépassement mini = max(30cm, lapp)
    const lenRenX=renfLen(tW,tampCX,L,cov,extAncr*100,rnD); // barre parallèle à L
    const lenRenY=renfLen(tH,tampCY,l,cov,extAncr*100,rnD); // barre parallèle à l
    const kgRenX=wt(rnD,rnNb*nap*lenRenX);
    const kgRenY=wt(rnD,rnNb*nap*lenRenY);
    allRows.push({elem:'Renfort tampon Ø'+rnD+' — sens L (×'+rnNb+')',d:rnD,nb:rnNb*nap,len:lenRenX,kg:kgRenX,det:'Dépassement '+Math.round(extAncr*100)+'cm, limité au bord de la dalle',key:'dal.rx',sh:renfSh(tW,tampCX,L,cov,extAncr*100,rnD)});
    allRows.push({elem:'Renfort tampon Ø'+rnD+' — sens l (×'+rnNb+')',d:rnD,nb:rnNb*nap,len:lenRenY,kg:kgRenY,det:'Encadrement complet du tampon',key:'dal.ry',sh:renfSh(tH,tampCY,l,cov,extAncr*100,rnD)});
  }

  // --- CHAISES si 2 nappes ---
  if(nap===2){
    const chD=gi('dt-chd')||8,chSp=gv('dt-chs')||50;
    allRows.push(chRow('Nappes','dal.ch',dtCh(L,l,cov,chSp,{x:tampCX,y:tampCY,w:tW,h:tH}),chH(e,cov,mD,rD),chD));
  }

  const totalSteel=allRows.reduce((s,r)=>s+r.kg,0);
  // Volume béton (surface nette × épaisseur)
  const areaHole=td.type==='circ'?Math.PI*(tW/2)*(tH/2)/1e4:(tW*tH)/1e4;
  const conc=Math.max(0,(L*l/1e4-areaHole))*(e/100);

  renderRes('dtamp',{conc,steel:totalSteel,rows:allRows,label:'Dalle + Tampon',ded:{o:areaHole*e/100}});
  renderCoupage('dtamp',allRows);
  drawDTFerraillage(L,l,e,cov,mD,mS,rD,rS,td,nap,tampCX,tampCY,tampRX,tampRY);
  drawDTCoffrage(L,l,e,cov,td,tampCX,tampCY,tampRX,tampRY,nap);
  RES.dtamp.fiche=()=>renderDTFiche(L,l,e,td,conc,totalSteel,allRows);RES.dtamp.fiche();
  swTabByName('dtamp','res');
  showToast(t('toast_calc'));
}

// ---- FERRAILLAGE CANVAS ----
function drawDTFerraillage(L,l,e,cov,mD,mS,rD,rS,td,nap,tcx,tcy,trx,try2){
  const cv=document.getElementById('dt-fc');if(!cv)return;
  const W=Math.max(780,cv.offsetWidth);cv.width=W;cv.height=520;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,520);
  drawHdr(ctx,W,'Plan de ferraillage — Dalle '+L+'×'+l+' cm — e='+e+'cm — Tampon '+
    (td.type==='circ'?'Ø'+Math.round(td.w*10):'R'+Math.round(td.w*10)+'×'+Math.round(td.h*10))+'mm');
  const mg=52,oy=36;
  const sc=Math.min((W-mg*2-40)/L,(520-95)/l);
  const ox=mg;
  // dalle
  ctx.fillStyle='#d8d0be';ctx.fillRect(ox,oy,L*sc,l*sc);
  ctx.strokeStyle='#666';ctx.lineWidth=1.5;ctx.strokeRect(ox,oy,L*sc,l*sc);
  // enrobage
  ctx.strokeStyle='rgba(231,76,60,.4)';ctx.lineWidth=.7;ctx.setLineDash([3,2]);
  ctx.strokeRect(ox+cov*sc,oy+cov*sc,(L-2*cov)*sc,(l-2*cov)*sc);ctx.setLineDash([]);
  // tampon hole
  const tx=ox+tcx*sc,ty2=oy+tcy*sc;
  const trxs=trx*sc,trys=try2*sc;
  ctx.fillStyle='#c8c8c8';
  if(td.type==='circ'){ctx.beginPath();ctx.arc(tx,ty2,trxs,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.beginPath();ctx.arc(tx,ty2,trxs,0,Math.PI*2);ctx.stroke();
    // fonte pattern
    ctx.strokeStyle='#555';ctx.lineWidth=.5;
    for(let a=0;a<Math.PI*2;a+=Math.PI/8){ctx.beginPath();ctx.moveTo(tx,ty2);ctx.lineTo(tx+trxs*.9*Math.cos(a),ty2+trxs*.9*Math.sin(a));ctx.stroke();}
  } else {
    ctx.fillRect(tx-trxs,ty2-trys,trxs*2,trys*2);
    ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.strokeRect(tx-trxs,ty2-trys,trxs*2,trys*2);
  }
  // barres principales (sens L — horizontales)
  for(const barY of barPos(l,cov,mS)){
    const y=oy+barY*sc;
    const inZone=Math.abs(barY-tcy)<try2;
    ctx.lineWidth=inZone?1.5:1.8;
    if(!inZone){
      ctx.strokeStyle='#00707a';
      ctx.beginPath();ctx.moveTo(ox+cov*sc,y);ctx.lineTo(ox+(L-cov)*sc,y);ctx.stroke();
    } else {
      // tronçon gauche
      ctx.strokeStyle='#00707a';
      let xEndL,xStartR;
      if(td.type==='circ'){
        const dy=barY-tcy;
        const dx=Math.sqrt(Math.max(0,try2*try2-dy*dy));
        xEndL=ox+(tcx-dx)*sc; xStartR=ox+(tcx+dx)*sc;
      } else {xEndL=ox+(tcx-trx)*sc; xStartR=ox+(tcx+trx)*sc;}
      if(xEndL>ox+cov*sc+3){ctx.beginPath();ctx.moveTo(ox+cov*sc,y);ctx.lineTo(xEndL,y);ctx.stroke();
        ctx.beginPath();ctx.arc(xEndL,y,3,0,Math.PI*2);ctx.fillStyle='#00707a';ctx.fill();}
      if(xStartR<ox+(L-cov)*sc-3){ctx.strokeStyle='#00707a';ctx.beginPath();ctx.moveTo(xStartR,y);ctx.lineTo(ox+(L-cov)*sc,y);ctx.stroke();
        ctx.beginPath();ctx.arc(xStartR,y,3,0,Math.PI*2);ctx.fillStyle='#00707a';ctx.fill();}
    }
  }
  // barres répartition (sens l — verticales)
  for(const barX of barPos(L,cov,rS)){
    const x=ox+barX*sc;
    const inZone=Math.abs(barX-tcx)<trx;
    if(!inZone){
      ctx.strokeStyle='#7a5c00';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x,oy+cov*sc);ctx.lineTo(x,oy+(l-cov)*sc);ctx.stroke();
    } else {
      ctx.strokeStyle='#7a5c00';ctx.lineWidth=1.4;
      let yEndT,yStartB;
      if(td.type==='circ'){
        const dx=barX-tcx;
        const dy2=Math.sqrt(Math.max(0,trx*trx-dx*dx));
        yEndT=oy+(tcy-dy2)*sc; yStartB=oy+(tcy+dy2)*sc;
      } else {yEndT=oy+(tcy-try2)*sc; yStartB=oy+(tcy+try2)*sc;}
      if(yEndT>oy+cov*sc+3){ctx.beginPath();ctx.moveTo(x,oy+cov*sc);ctx.lineTo(x,yEndT);ctx.stroke();}
      if(yStartB<oy+(l-cov)*sc-3){ctx.beginPath();ctx.moveTo(x,yStartB);ctx.lineTo(x,oy+(l-cov)*sc);ctx.stroke();}
    }
  }
  // renfort
  if(S.dtRen){
    ctx.strokeStyle='#ad1457';ctx.lineWidth=2.2;ctx.setLineDash([6,3]);
    const ext=Math.max(30,lappLen(gi('dt-rend'),S.lappZone)*100)*sc;
    const nb=gi('dt-rennb');
    const x1=Math.max(ox+cov*sc,tx-trxs-ext),x2=Math.min(ox+(L-cov)*sc,tx+trxs+ext),y1=Math.max(oy+cov*sc,ty2-trys-ext),y2=Math.min(oy+(l-cov)*sc,ty2+trys+ext);
    for(let r=0;r<Math.min(nb,8);r++){ // une barre de chaque côté à tour de rôle
      const o=6+Math.floor(r/2)*6,sg=r%2?1:-1,yy=ty2+sg*(trys+o),xx=tx+sg*(trxs+o);
      if(yy>oy+2&&yy<oy+l*sc-2){ctx.beginPath();ctx.moveTo(x1,yy);ctx.lineTo(x2,yy);ctx.stroke();}
      if(xx>ox+2&&xx<ox+L*sc-2){ctx.beginPath();ctx.moveTo(xx,y1);ctx.lineTo(xx,y2);ctx.stroke();}
    }
    ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(tx,ty2,trxs+10,0,Math.PI*2);
    ctx.strokeStyle='rgba(46,204,113,.35)';ctx.lineWidth=7;ctx.stroke();
  }
  // trous de levage
  if(S.dtLev>=2){
    const off2=6*sc;
    [[ox+off2,oy+off2],[ox+L*sc-off2,oy+l*sc-off2],[ox+L*sc-off2,oy+off2],[ox+off2,oy+l*sc-off2]].slice(0,S.dtLev).forEach(([hx,hy])=>{
      ctx.fillStyle='#888';ctx.beginPath();ctx.arc(hx,hy,4.5,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#444';ctx.lineWidth=.8;ctx.stroke();
    });
  }
  // dimensions
  ctx.fillStyle='#333';ctx.font='bold 10px Plex Ar,sans-serif';ctx.textAlign='center';
  ctx.fillText(L+' cm',ox+L*sc/2,oy+l*sc+20);
  ctx.save();ctx.translate(ox+L*sc+18,oy+l*sc/2);ctx.rotate(Math.PI/2);ctx.fillText(l+' cm',0,0);ctx.restore();
  // legend
  const lx=ox,ly=oy+l*sc+33;
  [[`Ø${mD} t=${mS}cm (princ.)`,'#00707a'],[`Ø${rD} t=${rS}cm (répart.)`,'#7a5c00'],
   S.dtRen?[`Ø${gi('dt-rend')} renfort tampon`,'#ad1457']:null
  ].filter(Boolean).forEach((it,i)=>{
    ctx.fillStyle=it[1];ctx.fillRect(lx+i*185,ly,12,7);
    ctx.fillStyle='#333';ctx.font='9px Plex Ar,sans-serif';ctx.textAlign='left';ctx.fillText(it[0],lx+i*185+15,ly+7);
  });
  titleBlock(ctx,W,520);
}

// ---- COFFRAGE CANVAS ----
function drawDTCoffrage(L,l,e,cov,td,tcx,tcy,trx,try2,nap){
  const cv=document.getElementById('dt-cc');if(!cv)return;
  const W=Math.max(780,cv.offsetWidth);cv.width=W;cv.height=420;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,420);
  drawHdr(ctx,W,'Plan de coffrage — Dalle '+L+'×'+l+' cm — e='+e+' cm');
  const mg=52,oy=36;
  const sc=Math.min((W-mg*2-80)/L,(420-90)/l);
  const ox=mg;
  // coffrage surface
  ctx.fillStyle='#c8bfaa';ctx.fillRect(ox,oy,L*sc,l*sc);
  ctx.strokeStyle='#5a3a10';ctx.lineWidth=2.5;ctx.strokeRect(ox,oy,L*sc,l*sc);
  ctx.save();ctx.beginPath();ctx.rect(ox,oy,L*sc,l*sc);ctx.clip();ctx.strokeStyle='rgba(80,50,20,.25)';ctx.lineWidth=.6;
  for(let x=ox;x<=ox+L*sc;x+=7){ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x-l*sc*.15,oy+l*sc);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle='#ddd8c6';ctx.fillRect(ox+2,oy+2,L*sc-4,l*sc-4);
  // tampon
  const tx=ox+tcx*sc,ty2=oy+tcy*sc,trxs=trx*sc,trys=try2*sc;
  if(td.type==='circ'){
    ctx.fillStyle='#aaa';ctx.beginPath();ctx.arc(tx,ty2,trxs,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.beginPath();ctx.arc(tx,ty2,trxs,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#e74c3c';ctx.lineWidth=.8;ctx.setLineDash([4,2]);
    ctx.beginPath();ctx.arc(tx,ty2,trxs+6,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  } else {
    ctx.fillStyle='#bbb';ctx.fillRect(tx-trxs,ty2-trys,trxs*2,trys*2);
    ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.strokeRect(tx-trxs,ty2-trys,trxs*2,trys*2);
  }
  // enrobage
  ctx.strokeStyle='#e74c3c';ctx.lineWidth=.7;ctx.setLineDash([3,2]);
  ctx.strokeRect(ox+cov*sc,oy+cov*sc,(L-2*cov)*sc,(l-2*cov)*sc);ctx.setLineDash([]);
  ctx.fillStyle='#e74c3c';ctx.font='8px Plex Ar';ctx.textAlign='center';
  ctx.fillText('enrobage='+cov*10+'mm',ox+L*sc/2,oy+cov*sc-3);
  // trous levage
  if(S.dtLev>=2){
    const off2=6*sc;
    [[ox+off2,oy+off2],[ox+L*sc-off2,oy+l*sc-off2],[ox+L*sc-off2,oy+off2],[ox+off2,oy+l*sc-off2]].slice(0,S.dtLev).forEach(([hx,hy])=>{
      ctx.fillStyle='#888';ctx.beginPath();ctx.arc(hx,hy,4,0,Math.PI*2);ctx.fill();
    });
  }
  // coupe transversale (côté droit)
  const ox2=ox+L*sc+30,oy2=oy+l*sc/2-e*sc*1.2;
  const sw=70,sh=e*sc*2.4;
  ctx.fillStyle='#c8bfaa';ctx.fillRect(ox2,oy2,sw,sh);
  ctx.strokeStyle='#5a3a10';ctx.lineWidth=2;ctx.strokeRect(ox2,oy2,sw,sh);
  ctx.save();ctx.strokeStyle='rgba(80,50,20,.28)';ctx.lineWidth=.5;
  for(let y=oy2;y<=oy2+sh;y+=5){ctx.beginPath();ctx.moveTo(ox2,y);ctx.lineTo(ox2+sw,y);ctx.stroke();}
  ctx.restore();
  // armature dans coupe
  ctx.strokeStyle='#e74c3c';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(ox2+6,oy2+cov*sc);ctx.lineTo(ox2+sw-6,oy2+cov*sc);ctx.stroke();
  if(nap===2){
    ctx.beginPath();ctx.moveTo(ox2+6,oy2+sh-cov*sc);ctx.lineTo(ox2+sw-6,oy2+sh-cov*sc);ctx.stroke();
  }
  // tampon dans coupe
  ctx.fillStyle='#888';ctx.fillRect(ox2+sw/2-10,oy2-5,20,8);
  ctx.fillStyle='#333';ctx.font='9px Plex Ar';ctx.textAlign='center';
  ctx.fillText('Tampon',ox2+sw/2,oy2-8);
  ctx.fillText('Coupe A-A',ox2+sw/2,oy2-18);
  ctx.textAlign='left';ctx.fillText('e='+e+'cm',ox2+sw+6,oy2+sh/2);
  // dims
  ctx.fillStyle='#333';ctx.font='bold 10px Plex Ar';ctx.textAlign='center';
  ctx.fillText(L+' cm',ox+L*sc/2,oy+l*sc+18);
  ctx.save();ctx.translate(ox-15,oy+l*sc/2);ctx.rotate(-Math.PI/2);ctx.fillText(l+' cm',0,0);ctx.restore();
  ctx.fillText(td.type==='circ'?'Ø'+Math.round(td.w*10)+'mm':'R'+Math.round(td.w*10)+'×'+Math.round(td.h*10)+'mm',tx,ty2+trys+14);
  titleBlock(ctx,W,420);
}

// ---- FICHE TECHNIQUE ----
function renderDTFiche(L,l,e,td,conc,steel,rows){
  const el=document.getElementById('dtamp-fo');if(!el)return;
  const nap=(S.layers.dtamp&&S.layers.dtamp.m)||1;
  const tampLabel=gc('dt-type')==='cust'?(td.type==='circ'?'Ø'+td.w*10+' mm':td.w*10+'×'+td.h*10+' mm'):DT_TAMP[gc('dt-type')].info;
  const F=CUR_LANG==='fr';
  el.innerHTML=`<div class="card"><div class="ct">Fiche technique — Dalle + Tampon</div>
  <div class="g2">
  <div>
    <div class="sstl">${F?'Dimensions':'الأبعاد'}</div>
    <table class="rt" style="margin-bottom:12px"><tbody>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Dalle':'البلاطة'}</td><td class="hi">${L}×${l} cm — e=${e} cm</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Tampon':'الغطاء'}</td><td>${tampLabel}</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Position du tampon':'موضع الغطاء'}</td><td>${S.dtPos==='c'?(F?'Centré':'المنتصف'):(F?'Décalé':'إزاحة')+' ('+gv('dt-ox')+' ; '+gv('dt-oy')+' cm)'}</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Trous de levage':'ثقوب الرفع'}</td><td>${S.dtLev>0?S.dtLev+(F?' trous Ø25 mm':' ثقوب Ø25 mm'):(F?'Sans':'بدون')}</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Nappes':'عدد الطبقات'}</td><td>${nap}</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">Enrobage</td><td>${S.cover} mm</td></tr>
    </tbody></table>
    <div class="sstl">${F?'Béton':'الخرسانة'}</div>
    <table class="rt"><tbody>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Volume':'الحجم'}</td><td class="hi">${conc.toFixed(4)} m³</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Poids':'الوزن'}</td><td class="hi"><bdi>${(conc*S.dens).toFixed(0)} kg</bdi></td></tr>
    </tbody></table>
  </div>
  <div>
    <div class="sstl">${F?'Acier':'الحديد'}</div>
    <table class="rt" style="margin-bottom:12px"><tbody>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Poids total':'الوزن الكلي'}</td><td class="hi">${steel.toFixed(2)} kg</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'En quintaux':'بالقناطر'}</td><td class="hi">${rowsQ(rows).toFixed(3)} ${t('res_quintal')}</td></tr>
      <tr><td style="text-align:right;color:var(--t2)">${F?'Taux d\'armature':'معدل التسليح'}</td><td>${(steel/conc).toFixed(1)} kg/m³</td></tr>
    </tbody></table>
    <div class="sstl">${F?'Consignes de coulage':'تعليمات الصب'}</div>
    <div style="font-size:.76rem;color:var(--t2);line-height:1.85;background:var(--bg3);border-radius:5px;padding:10px">
      ${F?`• Coulage à plat, coffrage sur table vibrante<br>• Poser et fixer le cadre du tampon avant le coulage<br>• Trous de levage : tubes PVC Ø25 mm avant le coulage<br>• Vibrer sans toucher le tampon<br>• Cure humide 7 jours<br>• Levage après 28 jours pour les pièces lourdes`
      :`• صب أفقي، قالب مسطح على طاولة هزازة<br>• ضع إطار الغطاء في مكانه وثبّته قبل الصب<br>• ثقوب الرفع: أنابيب PVC Ø25 mm قبل الصب<br>• لا تهز فوق الغطاء مباشرة<br>• التبليل 7 أيام<br>• رفع القطع الثقيلة بعد 28 يوماً`}
    </div>
  </div>
  </div></div>`;
  trEl(document.getElementById('dtamp-fo'));
}


// ============================================================
// CALC — SEMELLE FILANTE
// ============================================================
function doCalcSeml(){
  if(!okInputs('seml'))return;
  const L=gv('seml-L'),B=gv('seml-B'),H=gv('seml-H');
  if(!L||!B||!H){showToast(t('warn_dims'));return;}
  const cov=S.cover/10,bl=S.barLen,lz=S.lappZone;
  const ld=gi('seml-ld'),ln=gi('seml-ln'),cd=gi('seml-cd'),cs=gv('seml-cs');
  const chd=gi('seml-chd'),chn=gi('seml-chn');
  const allRows=[];
  // barres longitudinales
  const lenLong=withLap(totalBL(L*100,cov,ld,S.hookType,S.hookType),ld,bl,lz);
  const kgLong=wt(ld,ln*lenLong);
  allRows.push({elem:'Barres long. Ø'+ld,d:ld,nb:ln,len:lenLong,kg:kgLong,det:ln+' barres × '+lenLong.toFixed(3)+'m',key:'s.l',sh:['U',hk(ld),L*100-2*cov,hk(ld)]});
  // cadres transversaux
  const nbCadres=Math.floor((L*100-2*cov)/cs+1e-9)+1;
  const lenCadre=cadreL(B,H,cov,cd);
  const kgCadres=wt(cd,nbCadres*lenCadre);
  allRows.push({elem:'Cadres transv. Ø'+cd,d:cd,nb:nbCadres,len:lenCadre,kg:kgCadres,det:nbCadres+' cadres × '+lenCadre.toFixed(3)+'m',key:'s.c',sh:['C',B-2*cov,H-2*cov,hookLen(cd,'135')*100]});
  // chapeaux
  if(chn>0){
    const lenChap=withLap(totalBL(L*100,cov,chd,S.hookType,S.hookType),chd,bl,lz);
    const kgChap=wt(chd,chn*lenChap);
    allRows.push({elem:'Chapeaux Ø'+chd,d:chd,nb:chn,len:lenChap,kg:kgChap,key:'s.t',sh:['U',hk(chd),L*100-2*cov,hk(chd)]});
  }
  const conc=L*(B/100)*(H/100);
  const steel=allRows.reduce((s,r)=>s+r.kg,0);
  renderRes('seml',{conc,steel,rows:allRows,label:'Semelle filante'});
  renderCoupage('seml',allRows);
  drawFerraillageSeml(L,B,H,cov,ld,ln,cd,cs);
  swTabByName('seml','res');showToast(t('toast_calc'));
}

// ============================================================
// CALC — POTEAU
// ============================================================
function doCalcPoteau(){
  if(!okInputs('poteau'))return;
  const circ=S.potShape==='circ',B=gv('pot-B'),H2=S.potShape==='rect'?gv('pot-H2'):B,Hl=gv('pot-Hl');
  if(!B||!H2||!Hl){showToast(t('warn_dims'));return;}
  const cov=S.cover/10,bl=S.barLen,lz=S.lappZone;
  const ld=gi('pot-ld'),ln=gi('pot-ln'),cd=gi('pot-cd'),cs=gv('pot-cs');
  const allRows=[];
  // barres longitudinales
  const lenLong=withLap(totalBL(Hl*100,cov,ld,S.hookType,'none'),ld,bl,lz);
  allRows.push({elem:'Barres long. Ø'+ld,d:ld,nb:ln,len:lenLong,kg:wt(ld,ln*lenLong),det:ln+' barres × '+lenLong.toFixed(3)+'m',key:'p.l',sh:['L',hk(ld),Hl*100-2*cov]});
  // cadres
  const nbCd=Math.floor((Hl*100-2*cov)/cs+1e-9)+1;
  const lCd=circ?withLap(Math.PI*(B-2*cov)/100+2*hookLen(cd,'135'),cd,bl,lz):cadreL(B,H2,cov,cd);
  allRows.push({elem:(circ?'Cerces Ø':'Cadres/Étriers Ø')+cd,d:cd,nb:nbCd,len:lCd,kg:wt(cd,nbCd*lCd),det:nbCd+' cadres × '+lCd.toFixed(3)+'m',key:'p.c',sh:circ?['O',B-2*cov]:['C',B-2*cov,H2-2*cov,hookLen(cd,'135')*100]});
  const conc=(circ?Math.PI/4*B*B:B*H2)/1e4*Hl;
  const steel=allRows.reduce((s,r)=>s+r.kg,0);
  renderRes('poteau',{conc,steel,rows:allRows,label:'Poteau BA'});
  renderCoupage('poteau',allRows);
  drawFerraillagePoteau(B,H2,Hl,cov,ld,ln,cd,cs,circ);
  swTabByName('poteau','res');showToast(t('toast_calc'));
}
function setPoteauShape(s,el){tBtn(el);S.potShape=s;updPotShape();upd3d('poteau');}
function updPotShape(){
  document.getElementById('pot-Hw').style.display=S.potShape==='rect'?'block':'none';
  document.getElementById('pot-Bl').textContent=tr(S.potShape==='circ'?'Diamètre D (cm)':S.potShape==='sq'?'Côté B (cm)':'B (cm)');
}

function updBsnTop(){document.getElementById('bsn-esw').style.display=gc('bsn-top')==='open'?'none':'block';upd3d('bsn');}
function updPuisTop(){document.getElementById('puis-edw').style.display=gc('puis-top')==='open'?'none':'block';upd3d('puis');}
// ============================================================
// CALC — PUISARD
// ============================================================
function doCalcPuis(){
  if(!okInputs('puis'))return;
  const L=gv('puis-L'),l=gv('puis-l'),H=gv('puis-H'),e=gv('puis-e'),ef=gv('puis-ef');
  if(!L||!l||!H||!e){showToast(t('warn_dims'));return;}
  const cov=S.cover/10,bl=S.barLen,lz=S.lappZone;
  const nap=(S.layers.puis&&S.layers.puis.m)||1;
  const Lo=L+2*e,lo=l+2*e;
  const allRows=[];let steel=0;
  const mL=calcMurUnif({key:'mL',name:'Mur long. ×2',dim:Lo,ext:Lo,ef,H,e,cov,bl,lz,nap,dv:gi('puis-vd'),t_v:gv('puis-vs'),dh:gi('puis-hd'),t_h:gv('puis-hs'),ep:epOf('puis')});
  mL.rows.forEach(r=>allRows.push({...r,nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));steel+=mL.kg*2;
  const mC=calcMurUnif({key:'mC',name:'Mur court ×2',dim:l,ext:lo,ef,H,e,cov,bl,lz,nap,dv:gi('puis-vd'),t_v:gv('puis-vs'),dh:gi('puis-hd'),t_h:gv('puis-hs'),ep:epOf('puis')});
  mC.rows.forEach(r=>allRows.push({...r,nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));steel+=mC.kg*2;
  const rad=calcNappeUnif({key:'rad',name:'Radier',L:Lo,l:lo,e:ef,cov,bl,lz,nap,dx:gi('puis-hd'),t_x:gv('puis-hs'),dy:gi('puis-vd'),t_y:gv('puis-vs')});
  allRows.push(...rad.rows);steel+=rad.kg;
  const hVol=holesVol('puis',e),wVol=(2*(Lo*e)+2*(l*e))*H/1e6-hVol,fVol=Lo*lo*ef/1e6;
  const top=gc('puis-top');let dVol=0,oVol=0;
  if(top!=='open'){
    const ed=gv('puis-ed'),to=top==='tampon'?tampOpen('r850'):{w:0,area:0};
    if(to.w&&!okTampon('puis',Lo,lo,Lo/2,lo/2,to.w/2,to.w/2))return;
    const dl=calcDalleAvecTampon({e:ed,L:Lo,l:lo,cov,t_x:gv('puis-vs'),t_y:gv('puis-hs'),dx:gi('puis-vd'),dy:gi('puis-hd'),nap,bl,lz,tW:to.w,tH:to.w});
    dl.rows.forEach(r=>allRows.push({...r,elem:'[Dalle couv.] '+r.elem}));steel+=dl.kg;
    dVol=(Lo*lo-to.area)*ed/1e6;oVol=to.area*ed/1e6;
  }
  const conc=wVol+fVol+dVol;
  renderRes('puis',{conc,steel,rows:allRows,label:'Puisard/Fosse',ded:{h:hVol,o:oVol}});
  renderCoupage('puis',allRows);
  drawPlan('puis');
  swTabByName('puis','res');showToast(t('toast_calc'));
}

// ============================================================
// FERRAILLAGE — SEMELLE
// ============================================================
function drawFerraillageSeml(L,B,H,cov,ld,ln,cd,cs){
  const cv=document.getElementById('seml-fc');if(!cv)return;
  const W=Math.max(700,cv.offsetWidth);cv.width=W;cv.height=360;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,360);
  drawHdr(ctx,W,'Plan de ferraillage — Semelle filante L='+L+'m B='+B+'cm H='+H+'cm');
  // Coupe transversale (B×H)
  const sc=Math.min((W*.4-40)/B,(280)/H);
  const ox=40,oy=40;
  ctx.fillStyle='#d4cabb';ctx.fillRect(ox,oy,B*sc,H*sc);
  ctx.strokeStyle='#666';ctx.lineWidth=1.5;ctx.strokeRect(ox,oy,B*sc,H*sc);
  // barres longitudinales (points)
  const cols=Math.ceil(ln/2);
  const rows2=Math.ceil(ln/cols);
  let bi=0;
  for(let r=0;r<rows2;r++)for(let cc=0;cc<cols&&bi<ln;cc++,bi++){
    const x=ox+cov*sc+(cc*(B-2*cov)*sc/(Math.max(cols-1,1)));
    const y=oy+cov*sc+(r*(H-2*cov)*sc/(Math.max(rows2-1,1)));
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#e74c3c';ctx.fill();
  }
  // cadres
  ctx.strokeStyle='#3498db';ctx.lineWidth=2;
  ctx.strokeRect(ox+cov*sc,oy+cov*sc,(B-2*cov)*sc,(H-2*cov)*sc);
  // Vue de côté (L×H)
  const ox2=W*.45,sc2=Math.min((W*.5-40)/(L*100),(280)/H);
  ctx.fillStyle='#d4cabb';ctx.fillRect(ox2,oy,L*100*sc2,H*sc);
  ctx.strokeStyle='#666';ctx.lineWidth=1.5;ctx.strokeRect(ox2,oy,L*100*sc2,H*sc);
  // barres long
  for(let i=0;i<ln;i++){
    const y2=oy+cov*sc+(Math.floor(i/cols)*(H-2*cov)*sc/(Math.max(rows2-1,1)));
    ctx.strokeStyle='#e74c3c';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(ox2+cov*sc2,y2);ctx.lineTo(ox2+(L*100-cov)*sc2,y2);ctx.stroke();
  }
  // cadres (points de repère)
  const nbC=Math.floor((L*100-2*cov)/cs+1e-9)+1;
  for(let i=0;i<=nbC;i++){
    const x2=ox2+cov*sc2+i*cs*sc2;if(x2>ox2+(L*100-cov)*sc2)break;
    ctx.strokeStyle='#3498db';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(x2,oy+cov*sc);ctx.lineTo(x2,oy+(H-cov)*sc);ctx.stroke();
  }
  ctx.fillStyle='#333';ctx.font='bold 10px Plex Ar';ctx.textAlign='center';
  ctx.fillText('Section B×H',ox+B*sc/2,oy+H*sc+18);
  ctx.fillText('Vue longitudinale',ox2+L*100*sc2/2,oy+H*sc+18);
  const lx=40,ly=oy+H*sc+35;
  [{c:'#e74c3c',t:'Barres long. Ø'+ld},{c:'#3498db',t:'Cadres Ø'+cd+' t='+cs+'cm'}].forEach((it,i)=>{
    ctx.fillStyle=it.c;ctx.fillRect(lx+i*200,ly,12,7);
    ctx.fillStyle='#333';ctx.font='9px Plex Ar';ctx.textAlign='left';ctx.fillText(it.t,lx+i*200+15,ly+7);
  });
  titleBlock(ctx,W,360);
}

// ============================================================
// FERRAILLAGE — POTEAU
// ============================================================
// positions des ln barres : 4 angles puis réparties sur les faces (ou sur le cercle)
function potBars(B,H,c,ln,circ){
  const out=[];
  if(circ){for(let i=0;i<ln;i++){const a=i*2*Math.PI/ln;out.push([B/2+(B/2-c)*Math.cos(a),B/2+(B/2-c)*Math.sin(a)]);}return out;}
  const w=B-2*c,h=H-2*c,side=[0,0,0,0]; // haut, bas, gauche, droite
  [[c,c],[B-c,H-c],[B-c,c],[c,H-c]].slice(0,ln).forEach(p=>out.push(p));
  for(let k=4;k<ln;k++){ // la barre suivante va sur la face dont l'espacement est le plus grand
    let best=0,bv=-1;
    [[w,0],[w,1],[h,2],[h,3]].forEach(([len,f])=>{const sp=len/(side[f]+1);if(sp>bv+1e-9){bv=sp;best=f;}});
    side[best]++;
  }
  side.forEach((n,f)=>{for(let i=1;i<=n;i++){const u=i/(n+1);out.push(f===0?[c+w*u,c]:f===1?[c+w*u,H-c]:f===2?[c,c+h*u]:[B-c,c+h*u]);}});
  return out;
}
function drawFerraillagePoteau(B,H2,Hl,cov,ld,ln,cd,cs,circ){
  const cv=document.getElementById('poteau-fc');if(!cv)return;
  const W=Math.max(700,cv.offsetWidth);cv.width=W;cv.height=400;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,400);
  drawHdr(ctx,W,'Plan de ferraillage — Poteau '+(circ?'Ø'+B:B+'×'+H2)+' cm — Hl='+Hl+'m');
  // section transversale
  const sc=Math.min((W*.45-40)/Math.max(B,H2),200/Math.max(B,H2));
  const ox=30,oy=50;
  ctx.fillStyle='#d4cabb';ctx.strokeStyle='#555';ctx.lineWidth=2;
  if(circ){ctx.beginPath();ctx.arc(ox+B*sc/2,oy+B*sc/2,B*sc/2,0,Math.PI*2);ctx.fill();ctx.stroke();}
  else{ctx.fillRect(ox,oy,B*sc,H2*sc);ctx.strokeRect(ox,oy,B*sc,H2*sc);}
  // cadre / cerce
  ctx.strokeStyle='#3498db';ctx.lineWidth=2;
  if(circ){ctx.beginPath();ctx.arc(ox+B*sc/2,oy+B*sc/2,(B/2-cov)*sc,0,Math.PI*2);ctx.stroke();}
  else ctx.strokeRect(ox+cov*sc,oy+cov*sc,(B-2*cov)*sc,(H2-2*cov)*sc);
  // barres longitudinales (coins + milieux)
  const positions=potBars(B,H2,cov+1,ln,circ);
  positions.forEach(([x,y])=>{
    ctx.beginPath();ctx.arc(ox+x*sc,oy+y*sc,4.5,0,Math.PI*2);
    ctx.fillStyle='#e74c3c';ctx.fill();ctx.strokeStyle='#c0392b';ctx.lineWidth=1;ctx.stroke();
  });
  // vue élévation
  const sc2=Math.min((W*.45-40)/B,280/(Hl*100));
  const ox2=W*.52,oy2=50;
  ctx.fillStyle='#d4cabb';ctx.fillRect(ox2,oy2,B*sc2,Hl*100*sc2);
  ctx.strokeStyle='#555';ctx.lineWidth=2;ctx.strokeRect(ox2,oy2,B*sc2,Hl*100*sc2);
  // barres vert
  const xPos=[...new Set(positions.map(p=>Math.round(p[0]*10)/10))];
  xPos.forEach(x=>{
    ctx.strokeStyle='#e74c3c';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(ox2+x*sc2,oy2+cov*sc2);ctx.lineTo(ox2+x*sc2,oy2+(Hl*100-cov)*sc2);ctx.stroke();
  });
  // cadres
  const nbC=Math.floor((Hl*100-2*cov)/cs+1e-9)+1;
  for(let i=0;i<nbC;i++){
    const y2=oy2+cov*sc2+i*cs*sc2;if(y2>oy2+(Hl*100-cov)*sc2)break;
    ctx.strokeStyle='#3498db';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(ox2+cov*sc2,y2);ctx.lineTo(ox2+(B-cov)*sc2,y2);ctx.stroke();
  }
  ctx.fillStyle='#333';ctx.font='bold 10px Plex Ar';ctx.textAlign='center';
  ctx.fillText('Section '+(circ?'Ø'+B:B+'×'+H2)+' cm — '+ln+'Ø'+ld,ox+B*sc/2,oy+H2*sc+16);
  ctx.fillText('Élévation H='+Hl+'m',ox2+B*sc2/2,oy2+Hl*100*sc2+16);
  titleBlock(ctx,W,400);
}


// ============================================================
// AI ASSISTANT PANEL — FLOATING
// ============================================================
function aiCalcCommand(q){
  const nums=(q.match(/[0-9]+\.?[0-9]*/g)||[]);
  const qLow=q.toLowerCase();
  if((qLow.includes('barre')||qLow.includes('سيخة')||qLow.includes('قنطار'))&&nums.length>=1){
    const d=+nums[0];
    if(RW[d])return['Ø'+d+' — '+RW[d]+' kg/m — barre '+S.barLen+'m','Barres/quintal: '+barTx(getBar(d)),'1 barre = '+(RW[d]*S.barLen).toFixed(3)+' kg'];
  }
  if(qLow.includes('recouvrement')||qLow.includes('تشابك')){
    if(nums.length>=1){const d=+nums[0];return['Recouvrement Ø'+d+':','40Ø: '+lappLen(d,'I').toFixed(2)+'m','50Ø: '+lappLen(d,'II').toFixed(2)+'m','60Ø: '+lappLen(d,'III').toFixed(2)+'m'];}
  }
  if(qLow.includes('crochet')||qLow.includes('خطاف')){
    if(nums.length>=1){const d=+nums[0];return['Crochets Ø'+d+':','90°: '+hookLen(d,'90').toFixed(3)+'m','135°: '+hookLen(d,'135').toFixed(3)+'m','180°: '+hookLen(d,'180').toFixed(3)+'m'];}
  }
  if((qLow.includes('volume')||qLow.includes('حجم'))&&nums.length>=3){
    const a=+nums[0],b=+nums[1],cc=+nums[2];
    return['Volume: '+a+'×'+b+'×'+cc+' cm','= '+(a*b*cc/1e6).toFixed(4)+' m³','= '+(a*b*cc/1e6*2500).toFixed(0)+' kg'];
  }
  return aiAnswer(q);
}

// ============================================================
// NAVIGATION
// ============================================================
function goSec(id,el){
  document.querySelectorAll('.sec').forEach(function(s){s.classList.remove('on');});
  document.querySelectorAll('.ni').forEach(function(n){n.classList.remove('on');});
  const sec=document.getElementById('sec-'+id);
  if(sec)sec.classList.add('on');
  if(el)el.classList.add('on');
  window.scrollTo(0,0);
  init3DFor(id);
  if(window.NAV)NAV.on(id);
}
function swTab(el,sec,pan){
  const parent=el.closest('.sec');
  if(!parent)return;
  parent.querySelectorAll('.it').forEach(function(t){t.classList.remove('on');});
  parent.querySelectorAll('.ip').forEach(function(p){p.classList.remove('on');});
  el.classList.add('on');
  const pe=document.getElementById(sec+'-'+pan);
  if(pe)pe.classList.add('on');
  if(window.ACIER)ACIER.onglet(sec,pan);
}
function swTabByName(sec,pan){
  if(LIVE)return;
  const secEl=document.getElementById('sec-'+sec);if(!secEl)return;
  secEl.querySelectorAll('.it').forEach(function(t){t.classList.remove('on');});
  secEl.querySelectorAll('.ip').forEach(function(p){p.classList.remove('on');});
  const pe=document.getElementById(sec+'-'+pan);if(pe)pe.classList.add('on');
  secEl.querySelectorAll('.it').forEach(function(t){
    const oc=t.getAttribute('onclick')||'';
    if(oc.includes(",'"+pan+"'"))t.classList.add('on');
  });
}

// ============================================================
// CALC — REGARD
// ============================================================
function updRegCov(){
  var v=gc('reg-cov');
  var dw=document.getElementById('reg-dalle-wrap');
  var tw=document.getElementById('reg-tampon-wrap');
  if(dw)dw.style.display=(v==='open')?'none':'block';
  if(tw)tw.style.display=(v==='tampon')?'block':'none';
  upd3d('reg');
}
function setRegTampPos(v,el){tBtn(el);S.regPos=v;document.getElementById('reg-off').style.display=v==='o'?'grid':'none';upd3d('reg');}
function regOff(){return S.regPos==='o'?{x:gv('reg-ox'),y:gv('reg-oy')}:{x:0,y:0};}
function setRegHands(n,el){tBtn(el);S.regHands=n;document.getElementById('reg-hw').style.display=n>0?'block':'none';}

// ============================================================
// MOTEUR UNIFIÉ — s'applique à Regard, Boîte, Puisard, etc.
// ============================================================
// retour des barres horizontales dans les angles (m)
function retAngle(d){return S.corner==='0'?0:S.corner==='50'?50*d/1000:15*d/1000;}
function calcMurUnif(p){
  // p: {dim (longueur du mur), ext (dimension hors tout : les barres horizontales vont jusqu'à la face extérieure),
  //     H, e, cov, t_v, t_h, dv, dh, nap, bl, lz, name, key, ep {d,n}, ef (radier), es (dalle coulée avec les murs)}
  // 1 nappe : un quadrillage au milieu du mur. 2 nappes : un quadrillage par face, reliés par des épingles.
  // Pas de cadre fermé : il court dans le sens des barres horizontales et compterait deux fois le même acier.
  var rows=[],c=p.cov,k=p.key||'m';
  var nb_v=nbBarsInDim(p.dim,p.t_v,c)*p.nap;
  // verticale : traverse le radier jusqu'à l'enrobage bas + crochet ; en haut, enrobage ou ancrage dans la dalle
  var dr=p.H-(p.ef?0:c)-(p.es?0:c)+(p.ef?p.ef-c:0)+(p.es?p.es-c:0);
  var len_v=withLap(dr/100+(p.es?2:1)*hookLen(p.dv,S.hookType),p.dv,p.bl,p.lz||'II');
  rows.push({elem:(p.name||'Mur')+' vert. Ø'+p.dv+' t='+p.t_v+'cm',
    d:p.dv,nb:nb_v,len:len_v,kg:wt(p.dv,nb_v*len_v),
    det:nb_v+' barres × '+len_v.toFixed(3)+'m',key:k+'.v',sh:p.es?['U',hk(p.dv),dr,hk(p.dv)]:['L',hk(p.dv),dr]});
  var nb_h=nbBarsInDim(p.H,p.t_h,c)*p.nap,dh=(p.ext||p.dim)-2*c,ra=retAngle(p.dh);
  var len_h=withLap(dh/100+2*ra,p.dh,p.bl,p.lz||'II');
  rows.push({elem:(p.name||'Mur')+' horiz. Ø'+p.dh+' t='+p.t_h+'cm',
    d:p.dh,nb:nb_h,len:len_h,kg:wt(p.dh,nb_h*len_h),
    det:nb_h+' barres × '+len_h.toFixed(3)+'m',key:k+'.h',sh:['R',ra*100,dh,ra*100]});
  if(p.nap===2)rows.push(epRow(p.name||'Mur',k+'.ep',epGrid(p.dim,p.H,p.ep.n).nb,p.e-2*c,p.ep));
  return{rows,kg:rows.reduce(function(s,r){return s+r.kg;},0)};
}
function epRow(name,key,nb,w,ep){
  var h=hookLen(ep.d,'135'),len=w/100+2*h;
  return{elem:name+' épingles Ø'+ep.d+' ('+ep.n+'/m²)',d:ep.d,nb:nb,len:len,kg:wt(ep.d,nb*len),det:nb+' épingles × '+len.toFixed(3)+'m',key:key,sh:['ep',h*100,w,h*100]};
}

function calcNappeUnif(p){
  // p: {L, l, e (épaisseur), cov, t_x, t_y, dx, dy, nap, bl, lz, name, key}
  var rows=[],k=p.key||'n';
  var nb_x=nbBarsInDim(p.l,p.t_x,p.cov)*p.nap;
  var len_x=withLap((p.L-2*p.cov)/100+2*hookLen(p.dx,S.hookType),p.dx,p.bl,p.lz||'II');
  rows.push({elem:(p.name||'Nappe')+' '+(p.nx||'X')+' Ø'+p.dx+' t='+p.t_x+'cm',
    d:p.dx,nb:nb_x,len:len_x,kg:wt(p.dx,nb_x*len_x),
    det:nb_x+' × '+len_x.toFixed(3)+'m',key:k+'.x',sh:['U',hk(p.dx),p.L-2*p.cov,hk(p.dx)]});
  var nb_y=nbBarsInDim(p.L,p.t_y,p.cov)*p.nap;
  var len_y=withLap((p.l-2*p.cov)/100+2*hookLen(p.dy,S.hookType),p.dy,p.bl,p.lz||'II');
  rows.push({elem:(p.name||'Nappe')+' '+(p.ny||'Y')+' Ø'+p.dy+' t='+p.t_y+'cm',
    d:p.dy,nb:nb_y,len:len_y,kg:wt(p.dy,nb_y*len_y),
    det:nb_y+' × '+len_y.toFixed(3)+'m',key:k+'.y',sh:['U',hk(p.dy),p.l-2*p.cov,hk(p.dy)]});
  if(p.nap===2)rows.push(chRow(p.name||'Nappe',k+'.ch',chPos(p.L,p.l),chH(p.e,p.cov,p.dx,p.dy)));
  return{rows,kg:rows.reduce(function(s,r){return s+r.kg;},0)};
}

// barre de renfort le long de l'ouverture w : dépasse de ext de chaque côté (cm) ;
// si le bord de la dalle arrive avant, elle s'arrête à l'enrobage et se termine par un crochet
function renfLen(w,c,dim,cov,ext,d){
  var len=w;
  [c-w/2-cov,dim-c-w/2-cov].forEach(function(av){av=Math.max(0,av);len+=av+1e-9>=ext?ext:av+hookLen(d,S.hookType)*100;});
  return len/100;
}
function renfSh(w,c,dim,cov,ext,d){
  var m=w,h=[c-w/2-cov,dim-c-w/2-cov].map(function(av){av=Math.max(0,av);m+=Math.min(av,ext);return av+1e-9>=ext?0:hookLen(d,S.hookType)*100;});
  return['U',h[0],m,h[1]];
}
function calcDalleAvecTampon(p){
  // p: {L, l, cov, t_x, t_y, dx, dy, nap, bl, lz, tW, tH, name}
  // t = single espacement (backward compat), dx/dy = diameters, t_x/t_y = spacings
  var t_x = p.t_x || p.t || 15;
  var t_y = p.t_y || p.t || 15;
  var dx = p.dx || p.d || 10;
  var dy = p.dy || p.d || 10;
  var rows=[];
  var tCX=p.L/2+(p.ox||0), tCY=p.l/2+(p.oy||0);
  var tW=p.tW||0, tH=p.tH||0;

  // Barres sens L (principales)
  var nbXF=0,nbXI=0;
  barPos(p.l,p.cov,t_x).forEach(function(y){if(tH>0&&Math.abs(y-tCY)<tH/2) nbXI++; else nbXF++;});
  var lenXF=withLap((p.L-2*p.cov)/100+2*hookLen(dx,S.hookType),dx,p.bl,p.lz||'II');
  if(nbXF>0) rows.push({elem:'Barres X Ø'+dx+' t='+t_x+'cm (complètes)',
    d:dx,nb:nbXF*p.nap,len:lenXF,kg:wt(dx,nbXF*p.nap*lenXF),det:(nbXF*p.nap)+' barres traversantes',key:'dal.x',sh:['U',hk(dx),p.L-2*p.cov,hk(dx)]});
  if(nbXI>0){
    var dL=Math.max(0,(tCX-tW/2-2*p.cov)/100);
    var dR=Math.max(0,(p.L-tCX-tW/2-2*p.cov)/100);
    var lL=dL+2*hookLen(dx,S.hookType);
    var lR=dR+2*hookLen(dx,S.hookType);
    rows.push({elem:'Barres X Ø'+dx+' (tronçons tampon)',
      d:dx,nb:nbXI*p.nap*2,len:(lL+lR)/2,kg:wt(dx,nbXI*p.nap*(lL+lR)),
      det:(nbXI*p.nap)+'×2 tronçons, crochet aux 2 bouts',parts:[{len:lL,qty:nbXI*p.nap},{len:lR,qty:nbXI*p.nap}],key:'dal.xi',sh:['U',hk(dx),dL*100,hk(dx)],sh2:dL===dR?null:['U',hk(dx),dR*100,hk(dx)]});
  }

  // Barres sens l (répartition)
  var nbYF=0,nbYI=0;
  barPos(p.L,p.cov,t_y).forEach(function(x){if(tW>0&&Math.abs(x-tCX)<tW/2) nbYI++; else nbYF++;});
  var lenYF=withLap((p.l-2*p.cov)/100+2*hookLen(dy,S.hookType),dy,p.bl,p.lz||'II');
  if(nbYF>0) rows.push({elem:'Barres Y Ø'+dy+' t='+t_y+'cm (complètes)',
    d:dy,nb:nbYF*p.nap,len:lenYF,kg:wt(dy,nbYF*p.nap*lenYF),det:(nbYF*p.nap)+' barres',key:'dal.y',sh:['U',hk(dy),p.l-2*p.cov,hk(dy)]});
  if(nbYI>0){
    var dT=Math.max(0,(tCY-tH/2-2*p.cov)/100);
    var dB=Math.max(0,(p.l-tCY-tH/2-2*p.cov)/100);
    var lT=dT+2*hookLen(dy,S.hookType);
    var lB=dB+2*hookLen(dy,S.hookType);
    rows.push({elem:'Barres Y Ø'+dy+' (tronçons tampon)',
      d:dy,nb:nbYI*p.nap*2,len:(lT+lB)/2,kg:wt(dy,nbYI*p.nap*(lT+lB)),det:(nbYI*p.nap)+'×2 tronçons, crochet aux 2 bouts',parts:[{len:lT,qty:nbYI*p.nap},{len:lB,qty:nbYI*p.nap}],key:'dal.yi',sh:['U',hk(dy),dT*100,hk(dy)],sh2:dT===dB?null:['U',hk(dy),dB*100,hk(dy)]});
  }

  // Renfort autour tampon
  if(tW>0){
    [['sens L',tW,tCX,p.L],['sens l',tH,tCY,p.l]].forEach(function(z){
      var lenRen=renfLen(z[1],z[2],z[3],p.cov,30,dx);
      rows.push({elem:'Renfort tampon Ø'+dx+' — '+z[0],d:dx,nb:4*p.nap,len:lenRen,kg:wt(dx,4*p.nap*lenRen),det:(4*p.nap)+' barres autour du tampon',key:z[0]==='sens L'?'dal.rx':'dal.ry',sh:renfSh(z[1],z[2],z[3],p.cov,30,dx)});
    });
  }
  if(p.nap===2)rows.push(chRow('Nappes','dal.ch',chPos(p.L,p.l,{x:tCX,y:tCY,w:tW,h:tH}),chH(p.e,p.cov,dx,dy)));
  return{rows,kg:rows.reduce(function(s,r){return s+r.kg;},0)};
}

// ============================================================
// OUTILS COMMUNS — trous, tampon, contrôle des saisies
// ============================================================
// volume des passages de tuyaux (m³) : π/4·DN²·e, e en cm
function holesVol(sec,e){
  var v=0,n=S.holes[sec]||0;
  for(var i=1;i<=n;i++){
    var el=document.getElementById(sec+'-h'+i+'d');if(!el)continue;
    var dn=parseInt(String(el.value).replace('DN',''))||0;
    v+=Math.PI/4*Math.pow(dn/1000,2)*(e/100);
  }
  return v;
}
function tampOpen(tt){ // ouverture du tampon : dimensions (cm) et surface (cm²)
  var w=tt==='c600'?60:tt==='c800'?80:85,c=tt!=='r850';
  return{w:w,circ:c,area:c?Math.PI/4*w*w:w*w};
}
var ZERO_OK=/^(dt-ox|dt-oy|reg-ox|reg-oy|seml-chn|dt-rennb)$|-h\dh$|-iw\do$/;
var EPS={reg:['reg-e','reg-ef','reg-ed'],tamp:['tamp-e'],boit:['boit-e'],resR:['resR-e','resR-ef','resR-es'],resC:['resC-e','resC-ef'],
  dall:['dall-e'],cham:['cham-e'],bsn:['bsn-e','bsn-ef','bsn-es'],dtamp:['dt-e'],seml:['seml-B','seml-H'],poteau:['pot-B','pot-H2'],puis:['puis-e','puis-ef','puis-ed']};
function isHid(el,box){for(var p=el;p&&p!==box;p=p.parentElement)if(p.style&&p.style.display==='none')return true;return false;}
function badField(sec,el,msg){
  if(LIVE){el.classList.add('bad');S.err=msg;return false;}
  swTabByName(sec,'inp');
  var fg=el.closest('.fg'),lb=fg&&fg.querySelector('.fl');
  el.classList.add('bad');setTimeout(function(){el.classList.remove('bad');},4000);
  try{el.scrollIntoView({block:'center'});el.focus({preventScroll:true});}catch(e){}
  showToast(''+msg+(lb?' : '+lb.textContent.trim():''));
  return false;
}
function okInputs(sec){
  S.dens=parseFloat((document.getElementById('cfgDens')||{}).value)||2500;
  var box=document.getElementById(sec+'-inp');if(!box)return true;
  var list=box.querySelectorAll('input[type=number]');
  for(var i=0;i<list.length;i++){
    var el=list[i],v=parseFloat(el.value);
    if(isHid(el,box))continue;
    if(ZERO_OK.test(el.id)?!(v>=0||/-o[xy]$/.test(el.id)&&isFinite(v)):!(v>0))return badField(sec,el,t('err_val'));
  }
  var ids=EPS[sec]||[];
  for(var k=0;k<ids.length;k++){
    var q=document.getElementById(ids[k]);
    if(q&&!isHid(q,box)&&parseFloat(q.value)<=2*S.cover/10)return badField(sec,q,t('err_cov')+' ('+S.cover+' mm)');
  }
  // أنبوب أعرض من الجدار من الداخل أو أعلى منه: لا يمكن تنفيذه، وخصم ثقبه يعطي خرسانة أقل من الحقيقة
  for(var h=1;h<=(S.holes[sec]||0);h++){
    var hd=document.getElementById(sec+'-h'+h+'d'),hw=document.getElementById(sec+'-h'+h+'w'),hh=document.getElementById(sec+'-h'+h+'h');if(!hd||!hw||!hh)continue;
    var u=/^(cham|bsn)$/.test(sec)?100:1,D=(parseInt(String(hd.value).replace('DN',''))||0)/10,cote=/droite|gauche/.test(hw.value)?'-l':'-L';
    if(D>gv(sec+cote)*u+1e-9||(parseFloat(hh.value)||0)+D>gv(sec+'-H')*u+1e-9)return badField(sec,hd,t('err_tuyau'));
  }
  return true;
}
function okTampon(sec,L,l,cx,cy,rx,ry){ // le tampon doit tenir dans la dalle, enrobage compris
  var c=S.cover/10;
  if(cx-rx<c||L-cx-rx<c||cy-ry<c||l-cy-ry<c){showToast(''+t('err_tamp')+' ('+L+'×'+l+' cm)');swTabByName(sec,'inp');return false;}
  return true;
}

// ============================================================
// REGARD DE VISITE
// ============================================================
function doCalcReg(){
  if(!okInputs('reg'))return;
  var L=gv('reg-L'),l=gv('reg-l'),H=gv('reg-H'),e=gv('reg-e'),ef=gv('reg-ef');
  if(!L||!l||!H||!e){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone;
  var nap=(S.layers.reg&&S.layers.reg.mur)||1;
  var Lo=L+2*e, lo=l+2*e; // dims EXTÉRIEURES auto
  var dv=gi('reg-mvd'),tv=gv('reg-mvs'),dh=gi('reg-mhd'),th=gv('reg-mhs');
  var allRows=[]; var steel=0;

  // ── MURS LONGITUDINAUX ×2 (dim = Lo = L+2e)
  var mL=calcMurUnif({key:'mL',name:'Mur long. (Lo='+Lo+'cm) ×2',dim:Lo,ext:Lo,ef,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('reg')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});
  steel+=mL.kg*2;

  // ── MURS TRANSVERSAUX ×2 (dim = l = dimension interne)
  var mC=calcMurUnif({key:'mC',name:'Mur court (l='+l+'cm) ×2',dim:l,ext:lo,ef,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('reg')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});
  steel+=mC.kg*2;

  // ── RADIER Lo×lo (dims extérieures)
  var rxd=gi('reg-rxd'),rxs=gv('reg-rxs'),ryd=gi('reg-ryd'),rys=gv('reg-rys');
  var radNap=(S.layers.reg&&S.layers.reg.rad)||nap;
  var rad=calcNappeUnif({key:'rad',e:ef,name:'Radier ('+Lo+'×'+lo+'cm)',L:Lo,l:lo,cov,t_x:rxs,t_y:rys,dx:rxd,dy:ryd,nap:radNap,bl,lz});
  allRows.push.apply(allRows,rad.rows); steel+=rad.kg;

  // ── MAQABIS (poignées de manutention)
  if(S.regHands>0){
    var phd=gi('reg-phd')||12;
    var lenP=(H/100)+0.4+2*hookLen(phd,'180');
    var kgP=wt(phd,S.regHands*lenP);
    allRows.push({elem:'Poignées Ø'+phd+' (maqabis)',d:phd,nb:S.regHands,len:lenP,kg:kgP,det:S.regHands+' poignées en U',key:'poi',sh:['po',hookLen(phd,'180')*100,H/2,40,H/2,hookLen(phd,'180')*100]});
    steel+=kgP;
  }

  // ── VOLUMES BÉTON
  var hVol=holesVol('reg',e);                  // passages de tuyaux
  var wVol=(2*(Lo*e)+2*(l*e))*H/1e6-hVol; // murs, trous déduits
  var fVol=Lo*lo*ef/1e6;              // radier
  var dalleVol=0, dallSteel=0, oVol=0;

  // ── DALLE DE COUVERTURE (séparée)
  var coverType=gc('reg-cov')||'tampon';
  if(coverType!=='open'){
    var ed=gv('reg-ed')||e;
    var dd=gi('reg-dd')||10, ds=gv('reg-ds')||15;
    var ddr=gi('reg-ddr')||dd, dsr=gv('reg-dsr')||ds; // répartition
    var dallNap=(S.layers.reg&&S.layers.reg.dall)||1;
    // Tampon dims
    var tW=0,tH_=0,tA=0,off=regOff();
    if(coverType==='tampon'){
      var to=tampOpen(gc('reg-ttype')||'r850');
      tW=to.w;tH_=to.w;tA=to.area;
      if(!okTampon('reg',Lo,lo,Lo/2+off.x,lo/2+off.y,tW/2,tH_/2))return;
    }
    var dp=calcDalleAvecTampon({e:ed,L:Lo,l:lo,cov,t_x:ds,t_y:dsr,dx:dd,dy:ddr,nap:dallNap,bl,lz,tW,tH:tH_,ox:off.x,oy:off.y});
    dp.rows.forEach(function(r){
      allRows.push(Object.assign({},r,{elem:'[Dalle couv.] '+r.elem}));
    });
    dallSteel=dp.kg; steel+=dallSteel;
    dalleVol=(Lo*lo-tA)*ed/1e6; oVol=tA*ed/1e6; // ouverture du tampon déduite
  }

  var totalConc=wVol+fVol+dalleVol;

  // Résumé dimensionnel dans extra
  var extra={v:Lo+'×'+lo,u:'cm ext.',l:'Dims extérieures (Lo×lo)'};
  renderRes('reg',{conc:totalConc,steel,rows:allRows,label:'Regard de visite',extra,ded:{h:hVol,o:oVol}});
  renderCoupage('reg',allRows);

  drawPlan('reg');
  drawCoffrage('reg-cc',{L,l,H,e,ef,cov,
    title:'Coffrage — Regard '+L+'×'+l+'×'+H+'cm (Lo='+Lo+' lo='+lo+')'});
  renderCoulage('reg',[
    {nom:'Radier '+Lo+'×'+lo+'cm ef='+ef+'cm',vol:fVol,note:'Étape 1'},
    {nom:'Murs e='+e+'cm, H='+H+'cm',vol:wVol,note:'Étape 2 — passes 50cm'},
    coverType!=='open'?{nom:'Dalle couv. '+Lo+'×'+lo+'cm',vol:dalleVol,note:'Étape 3 — après 7j cure'}:null
  ].filter(Boolean),totalConc);

  swTabByName('reg','res'); showToast(t('toast_calc'));
}

// ============================================================
// TAMPON / AVALOIR — cadre BA (4 côtés, sans fond) + poignées
// X = barres horizontales du cadre, Y = barres verticales
// ============================================================
function doCalcTamp(){
  if(!okInputs('tamp'))return;
  var L=gv('tamp-L'),l=gv('tamp-l'),H=gv('tamp-H'),e=gv('tamp-e');
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.tamp&&S.layers.tamp.m)||1;
  var Li=L-2*e,li=l-2*e;
  if(Li<=2*cov||li<=2*cov){showToast(t('warn_dims'));return;}
  var dh=gi('tamp-xd'),th=gv('tamp-xs'),dv=gi('tamp-yd'),tv=gv('tamp-ys');
  var allRows=[],steel=0;
  var mL=calcMurUnif({key:'mL',name:'Côté long (L='+L+'cm) ×2',dim:L,ext:L,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('tamp')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 côtés)'}));});steel+=mL.kg*2;
  var mC=calcMurUnif({key:'mC',name:'Côté court (l int='+li+'cm) ×2',dim:li,ext:l,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('tamp')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 côtés)'}));});steel+=mC.kg*2;
  if(S.hands>0){
    var phd=gi('tamp-phd')||12,lenP=H/100+0.4+2*hookLen(phd,'180'),kgP=wt(phd,S.hands*lenP);
    allRows.push({elem:'Poignées Ø'+phd,d:phd,nb:S.hands,len:lenP,kg:kgP,det:S.hands+' poignées en U',key:'poi',sh:['po',hookLen(phd,'180')*100,H/2,40,H/2,hookLen(phd,'180')*100]});steel+=kgP;
  }
  var conc=(L*l-Li*li)*H/1e6;
  renderRes('tamp',{conc,steel,rows:allRows,label:'Tampon / Avaloir',extra:{v:Li+'×'+li,u:'cm int.',l:t('res_open')}});
  renderCoupage('tamp',allRows);
  drawTampFerr({L,l,H,e,cov,nap,dh,th,dv,tv});
  drawCoffrage('tamp-cc',{L:Li,l:li,H,e,ef:0,cov,title:'Coffrage — Tampon '+L+'×'+l+'×'+H+'cm (e='+e+'cm)'});
  swTabByName('tamp','res');showToast(t('toast_calc'));
}
// vue en plan + coupe d'un côté
function drawTampFerr(p){
  var res=initCv('tamp-fc',360);if(!res)return;
  var ctx=res.ctx,W=res.W,CH=res.H;
  drawHdr(ctx,W,'Plan de ferraillage — Tampon '+p.L+'×'+p.l+'×'+p.H+'cm (e='+p.e+'cm)');
  var sc=Math.min((W*.5-70)/p.L,(CH-110)/p.l),ox=40,oy=42;
  ctx.fillStyle='#d4cabb';ctx.fillRect(ox,oy,p.L*sc,p.l*sc);
  ctx.fillStyle='#e8f4ff';ctx.fillRect(ox+p.e*sc,oy+p.e*sc,(p.L-2*p.e)*sc,(p.l-2*p.e)*sc);
  ctx.strokeStyle='#555';ctx.lineWidth=1.4;ctx.strokeRect(ox,oy,p.L*sc,p.l*sc);ctx.strokeRect(ox+p.e*sc,oy+p.e*sc,(p.L-2*p.e)*sc,(p.l-2*p.e)*sc);
  var offs=p.nap===2?[p.cov,p.e-p.cov]:[p.e/2];
  ctx.strokeStyle='#e74c3c';ctx.lineWidth=1.6;
  offs.forEach(function(o){
    [o,p.l-o].forEach(function(y){ctx.beginPath();ctx.moveTo(ox+p.cov*sc,oy+y*sc);ctx.lineTo(ox+(p.L-p.cov)*sc,oy+y*sc);ctx.stroke();});
    [o,p.L-o].forEach(function(x){ctx.beginPath();ctx.moveTo(ox+x*sc,oy+(p.e+p.cov)*sc);ctx.lineTo(ox+x*sc,oy+(p.l-p.e-p.cov)*sc);ctx.stroke();});
  });
  ctx.fillStyle='#3498db';
  var dot=function(x,y){ctx.beginPath();ctx.arc(ox+x*sc,oy+y*sc,2.4,0,Math.PI*2);ctx.fill();};
  offs.forEach(function(o){
    for(var x=p.cov;x<=p.L-p.cov+1e-6;x+=p.tv){dot(x,o);dot(x,p.l-o);}
    for(var y=p.e+p.cov;y<=p.l-p.e-p.cov+1e-6;y+=p.tv){dot(o,y);dot(p.L-o,y);}
  });
  ctx.fillStyle='#333';ctx.font='bold 10px Plex Ar,sans-serif';ctx.textAlign='center';
  ctx.fillText('L='+p.L+' cm',ox+p.L*sc/2,oy+p.l*sc+16);
  ctx.save();ctx.translate(ox-12,oy+p.l*sc/2);ctx.rotate(-Math.PI/2);ctx.fillText('l='+p.l+' cm',0,0);ctx.restore();
  // coupe d'un côté (e×H)
  var s2=Math.min((W*.3)/p.e,(CH-130)/p.H),x0=W*.66,y0=oy+14;
  ctx.fillStyle='#d4cabb';ctx.fillRect(x0,y0,p.e*s2,p.H*s2);ctx.strokeStyle='#555';ctx.lineWidth=1.4;ctx.strokeRect(x0,y0,p.e*s2,p.H*s2);
  offs.forEach(function(o){
    ctx.strokeStyle='#3498db';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0+o*s2,y0+p.cov*s2);ctx.lineTo(x0+o*s2,y0+(p.H-p.cov)*s2);ctx.stroke();
    ctx.fillStyle='#e74c3c';for(var y=p.cov;y<=p.H-p.cov+1e-6;y+=p.th){ctx.beginPath();ctx.arc(x0+o*s2+4,y0+y*s2,3.4,0,Math.PI*2);ctx.fill();}
  });
  ctx.fillStyle='#333';ctx.fillText('Coupe A-A',x0+p.e*s2/2,y0-5);ctx.fillText('e='+p.e+' cm',x0+p.e*s2/2,y0+p.H*s2+16);
  ctx.save();ctx.translate(x0-10,y0+p.H*s2/2);ctx.rotate(-Math.PI/2);ctx.fillText('H='+p.H+' cm',0,0);ctx.restore();
  [['Ø'+p.dh+' t='+p.th+'cm horiz.','#e74c3c'],['Ø'+p.dv+' t='+p.tv+'cm vert.','#3498db']].forEach(function(it,i){
    ctx.fillStyle=it[1];ctx.fillRect(ox+i*150,CH-24,12,7);ctx.fillStyle='#333';ctx.font='9px Plex Ar,sans-serif';ctx.textAlign='left';ctx.fillText(it[0],ox+i*150+16,CH-17);
  });
  titleBlock(ctx,W,CH);
}

// ============================================================
// BOÎTE DE BRANCHEMENT — même logique que Regard
// ============================================================
function doCalcBoit(){
  if(!okInputs('boit'))return;
  var L=gv('boit-L'),l=gv('boit-l'),H=gv('boit-H'),e=gv('boit-e');
  if(!L||!l||!H||!e){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone;
  var nap=(S.layers.boit&&S.layers.boit.m)||1;
  var Lo=L+2*e, lo=l+2*e;
  var dv=gi('boit-vd'),tv=gv('boit-vs'),dh=gi('boit-hd'),th=gv('boit-hs');
  var allRows=[]; var steel=0;

  var mL=calcMurUnif({key:'mL',name:'Mur long. ×2',dim:Lo,ext:Lo,ef:e,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('boit')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});
  steel+=mL.kg*2;

  var mC=calcMurUnif({key:'mC',name:'Mur court ×2',dim:l,ext:lo,ef:e,H,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('boit')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});
  steel+=mC.kg*2;

  var rad=calcNappeUnif({key:'rad',e:e,name:'Radier',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
  allRows.push.apply(allRows,rad.rows); steel+=rad.kg;

  var hVol=holesVol('boit',e),wVol=(2*(Lo*e)+2*(l*e))*H/1e6-hVol, fVol=Lo*lo*e/1e6;
  renderRes('boit',{conc:wVol+fVol,steel,rows:allRows,label:'Boîte de branchement',ded:{h:hVol},
    extra:{v:Lo+'×'+lo,u:'cm ext.',l:'Dims extérieures'}});
  renderCoupage('boit',allRows);
  drawPlan('boit');
  swTabByName('boit','res'); showToast(t('toast_calc'));
}





function doCalcResR(){
  if(!okInputs('resR'))return;
  var L=gv('resR-L'),l=gv('resR-l'),H=gv('resR-H'),e=gv('resR-e'),ef=gv('resR-ef');
  if(!L||!l||!H){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.resR&&S.layers.resR.m)||2;
  var Lc=L*100,lc=l*100,Hc=H*100,Lo=Lc+2*e,lo=lc+2*e;
  var dv=gi('resR-mvd'),tv=gv('resR-mvs'),dh=gi('resR-mhd'),th=gv('resR-mhs');
  var es=gc('resR-top')==='dalle'?gv('resR-es'):0;
  var allRows=[],steel=0;
  var mL=calcMurUnif({key:'mL',name:'Mur long. ×2',dim:Lo,ext:Lo,ef,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('resR')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mL.kg*2;
  var mC=calcMurUnif({key:'mC',name:'Mur court ×2',dim:lc,ext:lo,ef,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('resR')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mC.kg*2;
  var rad=calcNappeUnif({key:'rad',e:ef,name:'Radier',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
  allRows.push.apply(allRows,rad.rows);steel+=rad.kg;
  var hasRoof=gc('resR-top')==='dalle';var roofConc=0;
  if(hasRoof){
    var roof=calcNappeUnif({key:'dal',e:es,name:'Dalle couv.',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
    allRows.push.apply(allRows,roof.rows);steel+=roof.kg;roofConc=Lo*lo*(es/100)/1e4;
  }
  var wVol=(2*(Lo*e)+2*(lc*e))*Hc/1e6,fVol=Lo*lo*(ef/100)/1e4,conc=wVol+fVol+roofConc;
  renderRes('resR',{conc,steel,rows:allRows,label:'Réservoir rect.',extra:{v:(L*l*H).toFixed(2),u:'m³',l:'Capacité'}});
  renderCoupage('resR',allRows);
  drawPlan('resR');
  drawCoffrage('resR-cc',{L:Lc,l:lc,H:Hc,e,ef,cov,title:'Coffrage — Réservoir '+L+'×'+l+'×'+H+'m'});
  renderCoulage('resR',[{nom:'Radier',vol:fVol,note:'Étape 1'},{nom:'Murs',vol:wVol,note:'Étape 2'},hasRoof?{nom:'Dalle de couverture',vol:roofConc,note:'Étape 3'}:null].filter(Boolean),conc);
  swTabByName('resR','res');showToast(t('toast_calc'));
}

function doCalcResC(){
  if(!okInputs('resC'))return;
  var D=gv('resC-D'),H=gv('resC-H'),e=gv('resC-e'),ef=gv('resC-ef');
  if(!D||!H){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.resC&&S.layers.resC.m)||1;
  var hd=gi('resC-hd'),hs=gv('resC-hs'),vd=gi('resC-vd'),vs=gv('resC-vs');
  var Rext=D/2+e/100;
  var allRows=[];
  var nbR=Math.floor((H*100-2*cov)/hs+1e-9)+1,circ=2*Math.PI*(Rext-e/200);
  var lenR=withLap(circ+lappLen(hd,lz),hd,bl,lz); // anneau fermé : un recouvrement de fermeture + ceux des joints
  allRows.push({elem:'Anneaux horiz. Ø'+hd+' t='+hs+'cm',d:hd,nb:nbR*nap,len:lenR,kg:wt(hd,nbR*nap*lenR),key:'c.h',sh:['O',(2*Rext-e/100)*100]});
  var nbV=Math.ceil(2*Math.PI*Rext*100/vs)*nap,lenV=withLap((H*100-cov+ef-cov)/100+hookLen(vd,S.hookType),vd,bl,lz);
  allRows.push({elem:'Barres vert. Ø'+vd+' t='+vs+'cm',d:vd,nb:nbV,len:lenV,kg:wt(vd,nbV*lenV),key:'c.v',sh:['L',hk(vd),H*100-2*cov+ef]});
  if(nap===2)allRows.push(epRow('Paroi','c.ep',epGrid(circ*100,H*100,epOf('resC').n).nb,e-2*cov,epOf('resC')));
  // radier : quadrillage dans les deux sens, chaque barre a la longueur de sa corde
  var rd=gi('resC-rd'),rs=gv('resC-rs'),Rn=Rext*100-cov,nq=Math.floor(2*Rn/rs+1e-9)+1,y0=(nq-1)*rs/2,parts=[],tl=0,nt=0;
  for(var k=0;k<nq;k++){
    var y=-y0+k*rs,ch=2*Math.sqrt(Math.max(0,Rn*Rn-y*y))/100;
    if(ch<0.2)continue; // chute au bord : pas de barre
    var lq=withLap(ch+2*hookLen(rd,S.hookType),rd,bl,lz);
    parts.push({len:lq,qty:2*nap});tl+=lq*2*nap;nt+=2*nap;
  }
  allRows.push({elem:'Radier quadrillage Ø'+rd+' t='+rs+'cm (long. moyenne)',d:rd,nb:nt,len:tl/nt,parts:parts,kg:wt(rd,tl),det:'2 sens, longueurs variables',key:'rad.q',sh:['U',hk(rd),tl/nt*100-2*hk(rd),hk(rd)]});
  if(nap===2)allRows.push(chRow('Radier','rad.ch',chRond(Rext*100),chH(ef,cov,rd,rd)));
  var steel=allRows.reduce(function(s,r){return s+r.kg;},0);
  var conc=Math.PI*(Rext*Rext-(D/2)*(D/2))*H+Math.PI*Rext*Rext*(ef/100);
  renderRes('resC',{conc,steel,rows:allRows,label:'Réservoir circ.',extra:{v:(Math.PI*(D/2)*(D/2)*H).toFixed(2),u:'m³',l:'Capacité'}});
  renderCoupage('resC',allRows);
  drawFerrCirc('resC-fc',{D,H,e,cov,hd,hs,vd,vs,rd,rs,nap,title:'Ferraillage — Réservoir circ. D='+D+'m H='+H+'m'});
  swTabByName('resC','res');showToast(t('toast_calc'));
}

function doCalcDall(){
  if(!okInputs('dall'))return;
  var L=gv('dall-L'),l=gv('dall-l'),e=gv('dall-e');
  if(!L||!l||!e){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.dall&&S.layers.dall.m)||1;
  var xd=gi('dall-xd'),xs=gv('dall-xs'),yd=gi('dall-yd'),ys=gv('dall-ys');
  // armature principale portée par le sens court, répartition dans le sens long
  var ct=Math.min(L,l)*100,lg=Math.max(L,l)*100;
  var n=calcNappeUnif({key:'dal',e:e,name:'Dalle',nx:'princ. (sens court)',ny:'répart. (sens long)',L:ct,l:lg,cov,t_x:xs,t_y:ys,dx:xd,dy:yd,nap,bl,lz});
  renderRes('dall',{conc:L*l*(e/100),steel:n.kg,rows:n.rows,label:'Dalle/Plancher'});
  renderCoupage('dall',n.rows);
  drawFerrDalle('dall-fc',{L,l,e,cov,xd,xs,yd,ys,nap,title:'Ferraillage — Dalle '+L+'×'+l+'m'});
  swTabByName('dall','res');showToast(t('toast_calc'));
}

function doCalcCham(){
  if(!okInputs('cham'))return;
  var L=gv('cham-L'),l=gv('cham-l'),H=gv('cham-H'),e=gv('cham-e');
  if(!L||!l||!H||!e){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.cham&&S.layers.cham.m)||1;
  var Lc=L*100,lc=l*100,Hc=H*100,Lo=Lc+2*e,lo=lc+2*e;
  var dv=gi('cham-mvd'),tv=gv('cham-mvs'),dh=gi('cham-mhd'),th=gv('cham-mhs');
  var es=gc('cham-top')==='dalle'?e:0;
  var allRows=[],steel=0;
  var mL=calcMurUnif({key:'mL',name:'Mur long. ×2',dim:Lo,ext:Lo,ef:e,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('cham')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mL.kg*2;
  var mC=calcMurUnif({key:'mC',name:'Mur court ×2',dim:lc,ext:lo,ef:e,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('cham')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mC.kg*2;
  var rad=calcNappeUnif({key:'rad',e:e,name:'Radier',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
  allRows.push.apply(allRows,rad.rows);steel+=rad.kg;
  var hVol=holesVol('cham',e),wVol=(2*(Lo*e)+2*(lc*e))*Hc/1e6-hVol,fVol=Lo*lo*e/1e6;
  if(gc('cham-top')==='dalle'){
    var rf=calcNappeUnif({key:'dal',e:e,name:'Dalle couv.',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
    allRows.push.apply(allRows,rf.rows);steel+=rf.kg;fVol+=Lo*lo*e/1e6;
  }
  renderRes('cham',{conc:wVol+fVol,steel,rows:allRows,label:'Chambre/Salle',ded:{h:hVol}});
  renderCoupage('cham',allRows);
  drawPlan('cham');
  swTabByName('cham','res');showToast(t('toast_calc'));
}

function doCalcBsn(){
  if(!okInputs('bsn'))return;
  var L=gv('bsn-L'),l=gv('bsn-l'),H=gv('bsn-H'),e=gv('bsn-e'),ef=gv('bsn-ef');
  if(!L||!l||!H){showToast(t('warn_dims'));return;}
  var cov=S.cover/10,bl=S.barLen,lz=S.lappZone,nap=(S.layers.bsn&&S.layers.bsn.m)||2;
  var Lc=L*100,lc=l*100,Hc=H*100,Lo=Lc+2*e,lo=lc+2*e;
  var dv=gi('bsn-mvd'),tv=gv('bsn-mvs'),dh=gi('bsn-mhd'),th=gv('bsn-mhs');
  var allRows=[],steel=0;
  var hVol=holesVol('bsn',e),top=gc('bsn-top'),es=top==='open'?0:gv('bsn-es');
  var mL=calcMurUnif({key:'mL',name:'Mur ext. long. ×2',dim:Lo,ext:Lo,ef,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('bsn')});
  mL.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mL.kg*2;
  var mC=calcMurUnif({key:'mC',name:'Mur ext. court ×2',dim:lc,ext:lo,ef,es,H:Hc,e,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('bsn')});
  mC.rows.forEach(function(r){allRows.push(Object.assign({},r,{nb:r.nb*2,kg:r.kg*2,det:(r.nb*2)+' × '+r.len.toFixed(3)+'m (2 murs)'}));});steel+=mC.kg*2;
  var rad=calcNappeUnif({key:'rad',e:ef,name:'Radier',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
  allRows.push.apply(allRows,rad.rows);steel+=rad.kg;
  var iwVol=0;
  for(var i=1;i<=S.iwCount;i++){
    var ewEl=document.getElementById('bsn-iw'+i+'e'),dirEl=document.getElementById('bsn-iw'+i+'d');
    var ew=(ewEl?parseFloat(ewEl.value):20)||20,dir=dirEl?dirEl.value:'T';
    var ouv=gv('bsn-iw'+i+'o'),Hi=Hc-ouv; // ouverture basse sur toute la largeur
    if(Hi<=2*cov||ew<=2*cov){showToast('Cloison '+i+' : '+t('err_val'));swTabByName('bsn','inp');return;}
    var dim=dir==='T'?lc:Lc;
    var iw=calcMurUnif({key:'iw'+i,name:'Cloison '+i,dim,ext:dim+2*e,ef:ouv>0?0:ef,es,H:Hi,e:ew,cov,t_v:tv,t_h:th,dv,dh,nap,bl,lz,ep:epOf('bsn')});
    allRows.push.apply(allRows,iw.rows);steel+=iw.kg;iwVol+=dim*ew*Hi/1e6;
  }
  var wVol=(2*(Lo*e)+2*(lc*e))*Hc/1e6-hVol,fVol=Lo*lo*(ef/100)/1e4,dVol=0,oVol=0;
  if(es){
    // barres coupées aux tampons = même section remise en renfort autour de l'ouverture : quantité inchangée
    var rf=calcNappeUnif({key:'dal',e:es,name:'Dalle couv.',L:Lo,l:lo,cov,t_x:tv,t_y:th,dx:dv,dy:dh,nap,bl,lz});
    allRows.push.apply(allRows,rf.rows);steel+=rf.kg;
    var nt=top==='tampon'?S.iwCount+1:0;oVol=nt*85*85*es/1e6;dVol=Lo*lo*es/1e6-oVol;
  }
  var conc=wVol+fVol+iwVol+dVol;
  renderRes('bsn',{conc,steel,rows:allRows,label:'Bassin décantation',ded:{h:hVol,o:oVol},extra:{v:(L*l*H).toFixed(2),u:'m³',l:'Volume'}});
  renderCoupage('bsn',allRows);
  drawPlan('bsn');
  swTabByName('bsn','res');showToast(t('toast_calc'));
}


// ============================================================
// FERRAILLAGE DALLE (vue de dessus)
// ============================================================
function drawFerrDalle(cvId,p){
  var cv=document.getElementById(cvId);if(!cv)return;
  var W=Math.max(700,cv.offsetWidth);cv.width=W;cv.height=380;
  var ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,380);
  drawHdr(ctx,W,p.title||'Ferraillage Dalle');
  var Lm=p.L*100,lm=p.l*100,pr=p.l<=p.L,sx=pr?p.xs:p.ys,sy=pr?p.ys:p.xs,colP='#00707a',colR='#7a5c00'; // principales dans le sens court
  var sc=Math.min((W-190)/Lm,(380-95)/lm);
  var ox=46,oy=36;
  ctx.fillStyle='#d4cabb';ctx.fillRect(ox,oy,Lm*sc,lm*sc);
  ctx.strokeStyle='#888';ctx.lineWidth=1.5;ctx.strokeRect(ox,oy,Lm*sc,lm*sc);
  // barres ∥ l
  ctx.strokeStyle=pr?colP:colR;ctx.lineWidth=1.5;
  for(var lap=0;lap<(p.nap||1);lap++){
    var nb=Math.floor((Lm-2*p.cov)/sx+1e-9)+1;
    for(var i=0;i<nb;i++){var xb=ox+p.cov*sc+i*sx*sc+lap*4;if(xb>ox+(Lm-p.cov)*sc)break;ctx.beginPath();ctx.moveTo(xb,oy+p.cov*sc);ctx.lineTo(xb,oy+(lm-p.cov)*sc);ctx.stroke();}
  }
  // barres ∥ L
  ctx.strokeStyle=pr?colR:colP;ctx.lineWidth=1.3;
  for(var lap=0;lap<(p.nap||1);lap++){
    var nb=Math.floor((lm-2*p.cov)/sy+1e-9)+1;
    for(var i=0;i<nb;i++){var yb=oy+p.cov*sc+i*sy*sc+lap*4;if(yb>oy+(lm-p.cov)*sc)break;ctx.beginPath();ctx.moveTo(ox+p.cov*sc,yb);ctx.lineTo(ox+(Lm-p.cov)*sc,yb);ctx.stroke();}
  }
  ctx.fillStyle='#333';ctx.font='bold 9px Plex Ar';ctx.textAlign='center';
  ctx.fillText('L='+p.L+'m',ox+Lm*sc/2,oy+lm*sc+16);
  ctx.save();ctx.translate(ox-14,oy+lm*sc/2);ctx.rotate(-Math.PI/2);ctx.fillText('l='+p.l+'m',0,0);ctx.restore();
  [['Ø'+p.xd+' t='+p.xs+'cm princ. (sens court)',colP],['Ø'+p.yd+' t='+p.ys+'cm répart.',colR]].forEach(function(it,i){ctx.fillStyle=it[1];ctx.fillRect(ox+i*200,366,12,7);ctx.fillStyle='#333';ctx.font='9px Plex Ar,sans-serif';ctx.textAlign='left';ctx.fillText(it[0],ox+i*200+16,373);});
  titleBlock(ctx,W,380);
}

// ============================================================
// FERRAILLAGE CIRC
// ============================================================
function drawFerrCirc(cvId,p){
  var cv=document.getElementById(cvId);if(!cv)return;
  var W=Math.max(600,cv.offsetWidth);cv.width=W;cv.height=400;
  var ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,400);
  drawHdr(ctx,W,p.title||'Ferraillage Circ.');
  var Rext=p.D/2+p.e/100;
  var sc=Math.min((W-80)/(2*Rext*100),(400-70)/(2*Rext*100));
  var cx2=W/2,cy2=210;
  ctx.fillStyle='#d4cabb';ctx.beginPath();ctx.arc(cx2,cy2,Rext*100*sc,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e8f4ff';ctx.beginPath();ctx.arc(cx2,cy2,p.D/2*100*sc,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#888';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.arc(cx2,cy2,Rext*100*sc,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(cx2,cy2,p.D/2*100*sc,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#e74c3c';ctx.lineWidth=1.2;
  var nbRings=Math.max(1,Math.floor((p.e-2*p.cov)/(p.hs||15)))+1;
  for(var lap=0;lap<(p.nap||1);lap++){
    for(var i=0;i<nbRings;i++){
      var r=(p.D/2*100+p.cov+i*(p.hs||15))*sc;
      if(r>Rext*100*sc-p.cov*sc)break;
      ctx.beginPath();ctx.arc(cx2,cy2,r,0,Math.PI*2);ctx.stroke();
    }
  }
  // barres verticales (points dans la paroi) et quadrillage du radier
  ctx.fillStyle='#3498db';
  var nbVert=Math.ceil(2*Math.PI*Rext*100/(p.vs||20)),rm=(p.D/2*100+p.e/2)*sc;
  for(var i=0;i<nbVert;i++){var ang=i*2*Math.PI/nbVert;ctx.beginPath();ctx.arc(cx2+rm*Math.cos(ang),cy2+rm*Math.sin(ang),2.6,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#2ecc71';ctx.lineWidth=1.1;
  var Rn=Rext*100-p.cov,nq=Math.floor(2*Rn/p.rs+1e-9)+1;
  for(var k=0;k<nq;k++){var y=-(nq-1)*p.rs/2+k*p.rs,h=Math.sqrt(Math.max(0,Rn*Rn-y*y));if(h<10)continue;
    ctx.beginPath();ctx.moveTo(cx2-h*sc,cy2+y*sc);ctx.lineTo(cx2+h*sc,cy2+y*sc);ctx.moveTo(cx2+y*sc,cy2-h*sc);ctx.lineTo(cx2+y*sc,cy2+h*sc);ctx.stroke();}
  [['Ø'+p.hd+' t='+p.hs+'cm anneaux','#e74c3c'],['Ø'+p.vd+' t='+p.vs+'cm vert.','#3498db'],['Ø'+p.rd+' t='+p.rs+'cm radier','#2ecc71']].forEach(function(it,i){ctx.fillStyle=it[1];ctx.fillRect(24,340+i*16,12,7);ctx.fillStyle='#333';ctx.font='9px Plex Ar,sans-serif';ctx.textAlign='left';ctx.fillText(it[0],40,347+i*16);});
  ctx.fillStyle='#333';ctx.font='9px Plex Ar';ctx.textAlign='center';
  ctx.fillText('D='+p.D+'m | Rext='+Rext.toFixed(2)+'m',cx2,cy2+Rext*100*sc+18);
  titleBlock(ctx,W,400);
}


// ============================================================
// DOMContentLoaded
// ============================================================

// ============================================================
// LAST CALC STORAGE — يحفظ آخر نتيجة للاستخدام في الأدوات
// (يُعبّأ مباشرة داخل renderRes)
// ============================================================
// LAST_CALC est déclaré avec l'état

// PRIX : voir chantier.js (calcPrix, fillPrixFromLastCalc)
// texte saisi par l'utilisateur : jamais interprété comme du HTML
// أرقام النتائج بالفاصلة كما في بقية البرامج (النص المعروض فقط، لا الحساب)
function virg(id){var el=typeof id==='string'?document.getElementById(id):id;if(!el)return;var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,ar=CUR_LANG!=='fr';while(n=w.nextNode()){var v=n.nodeValue,x=v;if(/\d\.\d/.test(v))x=v.replace(/(BC )?(\d)\.(?=\d)/g,function(m,b,d){return b?m:d+',';});if(ar)x=x.replace(/\bkg\/m³/g,'كغ/م³').replace(/m³/g,'م³').replace(/(^|\d ?)kg\b/g,'$1كغ').replace(/(\d) m\b/g,'$1 م');if(x!==v)n.nodeValue=x;}}
function jourLocal(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

// ============================================================
// RECAP — ملخص المشروع
// ============================================================
var RECAP_ITEMS = []; // {nom, vol, kg: للوحدة ؛ n: العدد ؛ p: {قطر: [[طول القطعة, عددها]]} لوحدة واحدة}
function pieces(rows){ // القطع مجموعة حسب القطر والطول
  var o={};rows.forEach(function(r){var m=o[r.d]=o[r.d]||{};pcs(r).forEach(function(x){var q=Math.round(+x.qty);if(!(x.len>0)||!(q>0))return;var k=String(+(+x.len).toFixed(4));m[k]=(m[k]||0)+q;});});
  Object.keys(o).forEach(function(d){var m=o[d];o[d]=Object.keys(m).map(function(k){return[+k,m[k]];});});return o;
}
function cleanRecap(a){return a.map(function(r){var p=null,n=Math.round(+r.n);if(r.p&&typeof r.p==='object'){p={};Object.keys(r.p).forEach(function(d){if(RW[d]&&Array.isArray(r.p[d]))p[d]=r.p[d].map(function(x){return[+x[0]||0,Math.round(+x[1])||0];}).filter(function(x){return x[0]>0&&x[1]>0;});});}return{nom:String(r.nom||''),vol:+r.vol||0,kg:+r.kg||0,n:n>0?n:1,p:p};});}
function addRecapItem(){
  var N=function(id){return CALC.num(document.getElementById(id).value)||0;};
  RECAP_ITEMS.push({nom:document.getElementById('recap-nom').value.trim()||(t('m_struct')+(RECAP_ITEMS.length+1)),vol:N('recap-vol'),kg:N('recap-kg'),n:1,p:null});
  document.getElementById('recap-nom').value='';document.getElementById('recap-vol').value='0';document.getElementById('recap-kg').value='0';
  renderRecap();
}
function addLastCalcToRecap(){
  if(!LAST_CALC){ showToast(t('m_need')); return; }
  var R=RES[LAST_CALC.sec];
  RECAP_ITEMS.push({nom:CHANTIER.titre(LAST_CALC.sec),vol:LAST_CALC.conc,kg:LAST_CALC.steel,n:1,p:R?pieces(R.data.rows):null});
  showToast(t('m_added') + LAST_CALC.label);
  renderRecap();
}
function removeRecapItem(i){RECAP_ITEMS.splice(i,1);renderRecap();}
function setRecapN(i,v){var n=Math.round(CALC.num(v));RECAP_ITEMS[i].n=n>0&&n<10000?n:1;renderRecap();}
// شراء الحديد لكل المشروع: كل القطع من كل الهياكل تُقطَّع معاً، فتقل البقايا
function achatAcier(){
  var all={},sep={},sans=[];
  RECAP_ITEMS.forEach(function(it){
    if(!it.p){if(it.kg>0)sans.push(it.nom);return;}
    Object.keys(it.p).forEach(function(d){var L=it.p[d].map(function(x){return{len:x[0],qty:x[1]};});sep[d]=(sep[d]||0)+optimCut(L,S.barLen).total*it.n;(all[d]=all[d]||[]).push.apply(all[d],L.map(function(x){return{len:x.len,qty:x.qty*it.n};}));});
  });
  var rows=Object.keys(all).map(Number).sort(function(a,b){return a-b;}).map(function(d){var c=optimCut(all[d],S.barLen);return{d:d,net:c.totLen*RW[d],bars:c.total,kg:c.total*S.barLen*RW[d],q:c.total/getBar(d),sep:sep[d],w:c.wPct};});
  return{rows:rows,sans:sans,net:rows.reduce(function(a,x){return a+x.net;},0),kg:rows.reduce(function(a,x){return a+x.kg;},0),q:rows.reduce(function(a,x){return a+x.q;},0)};
}
function achatTexte(){
  var A=achatAcier(),F=CUR_LANG==='fr',n=function(x,d){return x.toFixed(d).replace('.',',');};
  return(F?'Commande acier':'طلبية حديد')+' - '+(document.getElementById('proj-name').value.trim()||'EGTPH')+'\n'+A.rows.map(function(r){return'Ø'+r.d+': '+r.bars+(F?' barres de ':' سيخ ')+n(S.barLen,S.barLen%1?1:0)+' m = '+n(r.kg,1)+' kg = '+n(r.q,2)+(F?' quintaux':' قنطار');}).join('\n')+'\n'+(F?'Total: ':'المجموع: ')+n(A.kg,1)+' kg = '+n(A.q,2)+(F?' quintaux':' قنطار');
}
function copieAchat(){
  var x=achatTexte(),ok=function(){showToast(CUR_LANG==='fr'?'Commande copiée':'نُسخت الطلبية، الصقها في الرسالة');},ko=function(){var a=document.createElement('textarea');a.value=x;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){}a.remove();};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,ko);else ko();
}
function renderRecap(){
  var tbody=document.getElementById('recap-tbody'),tfoot=document.getElementById('recap-tfoot'),empty=document.getElementById('recap-empty'),ach=document.getElementById('recap-achat'),F=CUR_LANG==='fr',x=function(a,f){return F?f:a;};
  autoSave();
  if(!RECAP_ITEMS.length){tbody.innerHTML='';tfoot.innerHTML='';if(empty)empty.style.display='block';if(ach)ach.innerHTML='';return;}
  if(empty)empty.style.display='none';
  var V=0,K=0,NB=0,Q=0;
  tbody.innerHTML=RECAP_ITEMS.map(function(it,i){
    var v=it.vol*it.n,k=it.kg*it.n,z=itemQ(it)*it.n;V+=v;K+=k;NB+=it.n;Q+=z;
    var ratio=it.vol>0?(it.kg/it.vol).toFixed(0):'—';
    return '<tr><td><span class="badge bo2">'+(i+1)+'</span></td>'+
      '<td style="text-align:start;font-weight:600">'+esc(it.nom).replace(/\d+(?:[×x]\d+)+/g,'<bdi dir="ltr">$&</bdi>')+'</td>'+
      '<td><input class="fi nb" type="text" inputmode="numeric" value="'+it.n+'" aria-label="'+x('العدد','Nombre')+'" onchange="setRecapN('+i+',this.value)"></td>'+
      '<td class="hi">'+v.toFixed(3)+'</td><td>'+k.toFixed(1)+'</td><td>'+z.toFixed(3)+'</td>'+
      '<td><span class="badge '+(parseFloat(ratio)>180?'br2':parseFloat(ratio)>120?'bo2':'bg2')+'">'+ratio+'</span></td>'+
      '<td><button type="button" class="del" onclick="removeRecapItem('+i+')" aria-label="'+x('حذف','Supprimer')+'"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></td></tr>';
  }).join('');
  tfoot.innerHTML='<tr style="background:rgba(17,17,17,.08)"><td colspan="2" class="hi">'+t('res_total')+'</td><td class="hi">'+NB+'</td>'+
    '<td class="hi">'+V.toFixed(3)+'</td><td class="hi">'+K.toFixed(1)+'</td><td class="hi">'+Q.toFixed(3)+'</td><td class="hi">'+(V>0?(K/V).toFixed(0):'—')+'</td><td></td></tr>';
  if(ach){
    var A=achatAcier(),B=A.rows.reduce(function(a,r){return a+r.bars;},0),G=A.rows.reduce(function(a,r){return a+(r.sep-r.bars)*S.barLen*RW[r.d];},0);
    ach.innerHTML=!A.rows.length?'':'<div class="card"><div class="ct">'+x('الحديد الذي تشتريه لكل المشروع','Acier à acheter (projet)')+'</div><p class="sub">'+x('كل القطع تُقطَّع معاً من أسياخ '+S.barLen+' م، فتقل البقايا.','Débit commun de toutes les pièces, barres de '+S.barLen+' m.')+'</p><div class="tw"><table class="rt"><thead><tr><th>Ø</th><th>'+x('أسياخ','Barres')+'</th><th>'+x('وزن الشراء (كغ)','Poids acheté (kg)')+'</th><th>'+x('قنطار','Quintaux')+'</th><th>'+x('الوزن الصافي (كغ)','Net (kg)')+'</th><th>'+x('البقايا','Chutes')+'</th></tr></thead><tbody>'+A.rows.map(function(r){return'<tr><td><span class="badge bb2">Ø'+r.d+'</span></td><td class="hi">'+r.bars+'</td><td>'+r.kg.toFixed(1)+'</td><td>'+r.q.toFixed(2)+'</td><td>'+r.net.toFixed(1)+'</td><td>'+r.w.toFixed(1)+' %</td></tr>';}).join('')+'</tbody><tfoot><tr><td>'+t('res_total')+'</td><td>'+B+'</td><td>'+A.kg.toFixed(1)+'</td><td>'+A.q.toFixed(2)+'</td><td>'+A.net.toFixed(1)+'</td><td></td></tr></tfoot></table></div>'+
      (G>.05?CALC.chks([['ok',x('التقطيع المشترك يوفّر ','Débit commun : économie de ')+CALC.nf(G,1)+x(' كغ مقارنة بشراء كل هيكل وحده.',' kg.')]]):'')+(A.sans.length?CALC.chks([['w',x('غير داخل في هذا الجدول (أضيف باليد بلا قطع): ','Hors tableau (saisi à la main) : ')+A.sans.join('، ')]]):'')+'<div class="bbar"><button type="button" class="btn bp" onclick="copieAchat()">'+x('انسخ الطلبية للمورد','Copier la commande')+'</button><button type="button" class="btn bs" onclick="CHANTIER.commande()">'+x('إلى أوامر الشراء','Vers bon de commande')+'</button></div></div>';
    virg(ach);
  }
  virg(tbody);virg(tfoot);
}

function clearRecap(){
  if(!confirm(t('m_clear'))) return;
  RECAP_ITEMS = [];
  renderRecap();
}

function exportRecapCSV(){
  if(!RECAP_ITEMS.length){ showToast(t('m_empty')); return; }
  // séparateur « ; » et virgule décimale : s'ouvre en colonnes dans Excel français
  var q=function(x){return '"'+String(x).replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';},n=function(x,d){return x.toFixed(d).replace('.',',');};
  var F=CUR_LANG==='fr';
  var lines=['\uFEFF'+(F?['#','Ouvrage','Nombre','Béton m3','Acier kg','Acier quintal','Taux kg/m3']:['#','الهيكل','العدد','خرسانة م3','حديد كغ','حديد قنطار','معدل التسليح كغ/م3']).join(';')];
  var tV=0,tK=0,tQ=0;
  RECAP_ITEMS.forEach(function(it,i){
    var v=it.vol*it.n,k=it.kg*it.n,z=itemQ(it)*it.n;tV+=v;tK+=k;tQ+=z;
    lines.push([i+1,q(it.nom),it.n,n(v,3),n(k,1),n(z,3),it.vol>0?n(it.kg/it.vol,0):''].join(';'));
  });
  lines.push([q(t('res_total')),'','',n(tV,3),n(tK,1),n(tQ,3),tV>0?n(tK/tV,0):''].join(';'));
  var A=achatAcier();if(A.rows.length){lines.push('');lines.push((F?['Ø','Barres','Longueur m','Poids acheté kg','Quintaux','Net kg']:['Ø','أسياخ للشراء','طول السيخ م','وزن الشراء كغ','قنطار','الوزن الصافي كغ']).join(';'));A.rows.forEach(function(r){lines.push([r.d,r.bars,n(S.barLen,1),n(r.kg,1),n(r.q,2),n(r.net,1)].join(';'));});}
  var blob = new Blob([lines.join('\r\n')], {type:'text/csv;charset=utf-8'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'EGTPH_Recap_' + jourLocal() + '.csv';
  a.click();
}

// ============================================================
// PROJET — حفظ وتحميل
// ============================================================
function collectAllInputs(){
  var data = {};
  document.querySelectorAll('input[id], select[id]').forEach(function(el){
    if(el.type === 'file' || el.closest('.noproj')) return;
    data[el.id] = el.value;
  });
  return data;
}

function applyAllInputs(data){
  // anciens projets : les prix d'exemple n'étaient pas ceux de l'utilisateur
  var ex={'prix-acier':'9500','prix-ciment':'600','prix-sable':'4500','prix-gravier':'5500','prix-main':'8000'},anc=data['prix-bpe']===undefined;
  Object.keys(data).forEach(function(id){
    if(anc&&ex[id]!==undefined&&ex[id]===String(data[id]))return;
    var el = document.getElementById(id);
    if(!el || el.type === 'file') return;
    el.value = data[id];
  });
}

var ST_KEYS=['barLen','barMode','unit','cover','dens','lappZone','hookType','layers','dtPos','dtLev','dtRen','iwCount','hands','holes','regPos','regHands','potShape','corner'];
function projData(){
  var st={};ST_KEYS.forEach(function(k){st[k]=S[k];});
  return{_version:'6.0',_date:new Date().toISOString(),_name:document.getElementById('proj-name').value.trim()||'EGTPH_Project',
    _bureau:document.getElementById('proj-bureau').value,_desc:document.getElementById('proj-desc').value,
    state:st,inputs:collectAllInputs(),diamManual:diamManual,b12:1,recap:RECAP_ITEMS,tech:window.CALC?CALC.state():undefined};
}
// remet la page exactement dans l'état enregistré : champs dynamiques, valeurs, puis boutons
function applyProject(proj){
  var st=proj.state||{};
  ST_KEYS.forEach(function(k){if(st[k]!==undefined&&st[k]!==null)S[k]=JSON.parse(JSON.stringify(st[k]));});
  ['resR','bsn'].forEach(function(k){if(!S.layers[k])S.layers[k]={m:2};}); // le calcul prend 2 nappes par défaut pour ces deux pages
  if(!st.barMode)S.barMode=(S.barLen===6||S.barLen===12)?String(S.barLen):'c';
  Object.keys(S.holes).forEach(function(k){renderHUI(k,S.holes[k]);});
  renderIWUI(S.iwCount);
  if(proj.inputs)applyAllInputs(proj.inputs);
  if(S.barMode==='c')document.getElementById('custL').value=S.barLen;
  DIAMS.forEach(function(d){diamManual[d]=(proj.diamManual&&+proj.diamManual[d])||null;});
  if(Array.isArray(proj.recap))RECAP_ITEMS=cleanRecap(proj.recap);
  if(window.CALC)CALC.setState(proj.tech);
  rebuildDT();syncToggles();renderRecap();
  var on=document.querySelector('.sec.on');if(on)upd3d(on.id.slice(4));
}
// allume le bouton qui correspond à la valeur réellement utilisée par le calcul
function syncToggles(){
  document.querySelectorAll('.tb[onclick]').forEach(function(b){
    var m=b.getAttribute('onclick').match(/^(\w+)\((.*),this\)$/);if(!m)return;
    var a=m[2].split(',').map(function(x){x=x.trim();return x[0]==="'"?x.slice(1,-1):x==='true'?true:x==='false'?false:+x;}),v;
    switch(m[1]){
      case 'setBarLen':v=String(a[0])===S.barMode;break;
      case 'setCov':v=a[0]===S.cover;break; case 'setUnit':v=a[0]===S.unit;break;
      case 'setLZ':v=a[0]===S.lappZone;break; case 'setCorner':v=a[0]===S.corner;break; case 'setHook':v=a[0]===S.hookType;break;
      case 'setLay':v=((S.layers[a[0]]||{})[a[1]]||1)===a[2];break;
      case 'setH':v=S.holes[a[0]]===a[1];break; case 'setHands':v=a[0]===S.hands;break;
      case 'setIW':v=a[0]===S.iwCount;break; case 'setDTPos':v=a[0]===S.dtPos;break;
      case 'setDTLev':v=a[0]===S.dtLev;break; case 'setDTRen':v=a[0]===S.dtRen;break;
      case 'setRegTampPos':v=a[0]===S.regPos;break; case 'setRegHands':v=a[0]===S.regHands;break;
      case 'setPoteauShape':v=a[0]===S.potShape;break; default:return;
    }
    b.classList.toggle('on',v);
  });
  var show=function(id,c,d){var e=document.getElementById(id);if(e)e.style.display=c?(d||'block'):'none';};
  show('custLW',S.barMode==='c');show('tamp-hw',S.hands>0);show('reg-hw',S.regHands>0);show('reg-off',S.regPos==='o','grid');
  show('dt-off',S.dtPos==='o','grid');show('dt-ren-wrap',S.dtRen);show('dt-chair-wrap',(S.layers.dtamp||{}).m===2);
  ['reg','tamp','boit','resR','resC','cham','bsn','puis'].forEach(function(k){var y=S.layers[k]||{};epWrap(k,(k==='reg'?y.mur:y.m)||1);});
  updPotShape();updRegCov();updPuisTop();updBsnTop();updDTInfo();hookInfo();
}
var AUTO='egtph_ba_auto';
function autoSave(){if(!READY)return false;try{localStorage.setItem(AUTO,JSON.stringify(projData()));return true;}catch(e){return false;}}
// حتى 31/12/2026 كانت 6 م قيمة البداية وتُحفظ وحدها: تصير 12 م مرة واحدة. 12 أو طول مخصص أو أعداد مكتوبة باليد تبقى، والمشاريع المحفوظة لا تُمس
function vers12(p){
  if(!p||!p.inputs||p.b12||!p.state||p.state.barLen!==6||p.state.barMode==='c'||DIAMS.some(function(d){return p.diamManual&&+p.diamManual[d];}))return false;
  p.state.barLen=12;p.state.barMode='12';return true;
}
function saveCfg(){showToast(autoSave()?t('toast_saved'):t('m_bad'));}
function newProject(){if(!confirm(t('new_ok')))return;READY=false;try{localStorage.removeItem(AUTO);}catch(e){}location.reload();}
function saveProject(){
  var proj=projData(),name=proj._name;
  try{
    proj._key='egtph_proj_'+Date.now();
    localStorage.setItem(proj._key,JSON.stringify(proj));
  }catch(e){}
  autoSave();refreshRecentProjects();
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(proj,null,2)],{type:'application/json'}));
  a.download=name.replace(/[^a-zA-Z0-9\u0600-\u06FF _-]/g,'_')+'.json';
  a.click();
  showToast(t('m_saved')+name);
}
function openProj(proj){
  if(!proj||!proj._version||!proj.inputs){showToast(t('m_unknown'));return;}
  applyProject(proj);applyLang(CUR_LANG);autoSave();
  var info=document.getElementById('proj-load-info');
  info.innerHTML='<b style="color:var(--gr)">'+esc(t('m_loaded'))+'</b>'+esc(proj._name||'?')+'<br>'+esc((proj._date||'').slice(0,10))+'<br>'+esc(proj._bureau||'');
  info.className='gbox';
  showToast(t('m_loaded')+(proj._name||''));
}
function loadProject(input){
  var file=input.files[0];if(!file)return;
  var reader=new FileReader();
  reader.onload=function(e){
    var p=null;try{p=JSON.parse(e.target.result);}catch(err){showToast(t('m_bad'));return;}
    openProj(p);input.value='';
  };
  reader.readAsText(file);
}
function lsProj(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
function delProj(k){if(!confirm(t('rec_del_ok')))return;try{localStorage.removeItem(k);}catch(e){}refreshRecentProjects();}
function refreshRecentProjects(){
  var list=document.getElementById('proj-recent-list'),items=[];
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^egtph_proj_\d+$/.test(k)){var p=lsProj(k);if(p)items.push({k:k,p:p});}}}catch(e){}
  if(!items.length){list.innerHTML='<div class="wbox" data-i18n="rec_none">'+t('rec_none')+'</div>';return;}
  items.sort(function(a,b){return(b.p._date||'').localeCompare(a.p._date||'');});
  list.innerHTML=items.map(function(it){
    return '<div class="prow"><div><b style="color:var(--a2)">'+esc(it.p._name||'?')+'</b><br><span style="font-size:.8rem;color:var(--t2)">'+esc((it.p._date||'').slice(0,10))+(it.p.inputs?'':' · '+t('rec_old'))+'</span></div><div style="display:flex;gap:6px">'
      +(it.p.inputs?'<button class="btn bp" onclick="openProj(lsProj(\''+it.k+'\'))">'+t('rec_open')+'</button>':'')
      +'<button class="btn bs" onclick="delProj(\''+it.k+'\')">'+t('rec_del')+'</button></div></div>';
  }).join('');
}

document.addEventListener('DOMContentLoaded',function(){
  rebuildDT();
  renderHUI('reg',2);S.holes.reg=2;
  renderHUI('boit',1);S.holes.boit=1;
  renderHUI('bsn',2);S.holes.bsn=2;
  renderHUI('cham',2);S.holes.cham=2;
  renderHUI('puis',1);S.holes.puis=1;
  S.layers={reg:{mur:1,rad:1,dall:1},tamp:{m:1},boit:{m:1},
    resR:{m:2},resC:{m:1},dall:{m:1},cham:{m:1},bsn:{m:2},dtamp:{m:1},puis:{m:1}};
  var hw=document.getElementById('tamp-hw');if(hw)hw.style.display='block';
  var rw=document.getElementById('dt-ren-wrap');if(rw)rw.style.display='block';
  var cw=document.getElementById('dt-chair-wrap');if(cw)cw.style.display='none';
  setInterval(function(){
    var el=document.getElementById('clk');
    if(el)el.textContent=new Date().toLocaleTimeString(CUR_LANG==='fr'?'fr-FR':'ar-DZ');
  },1000);
  var last=lsProj(AUTO);
  var passe12=vers12(last);
  if(last&&last.inputs)try{applyProject(last);}catch(e){}
  else syncToggles();
  applyLang(CUR_LANG);
  READY=true;
  if(passe12){autoSave();showToast(CUR_LANG==='fr'?'Barres de 12 m par défaut (modifiable dans Réglages)':'طول السيخ صار 12 م، وتغيّره من الإعدادات');}
  // la dernière saisie est gardée toute seule sur l'appareil
  var tm=null;document.querySelector('.main').addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(autoSave,600);});
  document.querySelector('.main').addEventListener('click',function(){clearTimeout(tm);tm=setTimeout(autoSave,600);});
  window.addEventListener('pagehide',autoSave);
});

