#!/bin/bash
# يُرجع ملفات البرامج إلى آخر نسخة نجحت في الاختبارات (العلامة egtph-good). لا يلمس .github ولا السجل ولا بيانات Firebase.
set -e
git fetch -q -f origin refs/tags/egtph-good:refs/tags/egtph-good
git rm -rq --ignore-unmatch -- . ':(exclude).github'
git checkout egtph-good -- . ':(exclude).github'
git diff --cached --quiet && { echo "لا فرق"; exit 0; }
git -c user.name="egtph-gate" -c user.email="actions@users.noreply.github.com" commit -qm "البوابة: رجوع إلى آخر نسخة سليمة (فشل اختبار الحساب)"
