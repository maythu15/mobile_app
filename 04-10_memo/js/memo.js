"use strict";

// 効果音ファイルのパス（sound/ フォルダに用意して、拡張子やファイル名を合わせてください）
const sounds = {
  error: new Audio("sound/error.mp3"),
  confirm: new Audio("sound/confirm.mp3"),
  success: new Audio("sound/success.mp3"),
};

// ポップアップに表示する画像のパス（img/ フォルダに配置してファイル名を合わせてください）
const swalMedia = {
  error: "img/error.jpg",
  confirm: "img/confirm.jpg",
  success: "img/success.jpg", // 実際のファイル名（.jpg / .png / .webp など）に合わせてください
};

function playSound(type) {
  const audio = sounds[type];
  if (!audio) return;

  // 他の音声が鳴っていれば停止して巻き戻す
  Object.keys(sounds).forEach(function (key) {
    if (key !== type && sounds[key]) {
      sounds[key].pause();
      sounds[key].currentTime = 0;
    }
  });

  audio.currentTime = 0;
  audio.play().catch(function (err) {
    console.warn("Sound play failed:", type, err);
  });
}

function showSwal(options, soundType) {
  if (soundType) {
    playSound(soundType);
  }
  const config = Object.assign({}, options);
  if (soundType && swalMedia[soundType] && !config.imageUrl) {
    config.imageUrl = swalMedia[soundType];
    config.imageWidth = config.imageWidth || 120;
    config.imageHeight = config.imageHeight || 120;
    config.imageAlt = config.imageAlt || "Memo app image";
  }
  return Swal.fire(config);
}

window.addEventListener(
  "DOMContentLoaded",
  function () {
    if (typeof localStorage === "undefined") {
      window.alert("このブラウザはLocal Storage機能が実装されていません");
      return;
    } else {
      viewStorage();
      saveLocalStorage(); // 2.localStorageへの保存（ほぞん）
      delLocalStorage();
      selectTable();
      allClearLocalStorage();
    }
  },
  false,
);

function saveLocalStorage() {
  const save = document.getElementById("save");
  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;
      if (key == "" || value == "") {
        showSwal(
          {
            title: "Memo app🩵",
            html: "Key, Memoはいずれも必須です。⚠️",
            type: "error",
            allowOutsideClick: false,
          },
          "error",
        );
        return;
      } else {
        let w_msg =
          "LocalStorageに " + key + " " + value + " を保存（save）しますか❓💾";
        showSwal(
          {
            title: "Memo app🩵",
            html: w_msg,
            type: "question",
            showCancelButton: true,
          },
          "confirm",
        ).then(function (result) {
          if (result.value === true) {
            localStorage.setItem(key, value);
            viewStorage();
            let w_msg =
              "LocalStorageに" + key + " " + value + "を保存しました❗";
            showSwal(
              {
                title: "Memo app🩵",
                html: w_msg,
                type: "success",
                allowOutsideClick: false,
              },
              "success",
            );
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false,
  );
}

// 3.localStorageから選択されている行を削除（さくじょ）
function delLocalStorage() {
  const del = document.getElementById("del");
  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");
      let w_cnt = 0; // 選択（せんたく）されているチェックボックスの数が返却（へんきゃく）される
      w_cnt = selectCheckBox("del"); // テーブルからデータ選択（せんたく）

      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている " +
          w_cnt +
          " 件を削除（delete）しますか❓🗑️";
        showSwal(
          {
            title: "Memo app🩵",
            html: w_msg,
            type: "question",
            showCancelButton: true,
          },
          "confirm",
        ).then(function (result) {
          // 確認（かくにん）ダイアログで「OK」を押されたとき、削除（さくじょ）する
          if (result.value) {
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].firstChild.data,
                );
              }
            }
            viewStorage(); // localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
            let w_msg =
              "LocalStorageから " + w_cnt + " 件を削除（delete）しました❗✨";
            showSwal(
              {
                title: "Memo app🩵",
                html: w_msg,
                type: "success",
                allowOutsideClick: false,
              },
              "success",
            );
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false,
  );

  const table1 = document.getElementById("table1");
  table1.addEventListener("click", (e) => {
    if (e.target.classList.contains("trash")) {
      const tr = e.target.closest("tr");
      const key = tr.cells[1].textContent;
      const value = tr.cells[2].textContent;

      showSwal(
        {
          title: "Memo app🩵",
          html: `LocalStorageから「${key} ${value}」を削除(delete)しますか❓`,
          type: "question",
          showCancelButton: true,
        },
        "confirm",
      ).then((result) => {
        if (result.value === true) {
          localStorage.removeItem(key);
          viewStorage();

          showSwal(
            {
              title: "Memo app🩵",
              html: `LocalStorageから${key} ${value}を削除(delete)しました❗`,
              type: "success",
              allowOutsideClick: false,
            },
            "success",
          );
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    }
  });
}

// 4.localStorageからすべて削除（さくじょ）
function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");
  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      let w_msg =
        "LocalStorageのデータをすべて削除（all clear）します。\nよろしいですか❓";
      showSwal(
        {
          title: "Memo app🩵",
          html: w_msg,
          type: "question",
          showCancelButton: true,
        },
        "confirm",
      ).then(function (result) {
        if (result.value) {
          localStorage.clear();
          viewStorage();
          let w_msg = "LocalStorageのデータをすべて削除（all clear）しました❗";
          showSwal(
            {
              title: "Memo app🩵",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            },
            "success",
          );
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false,
  );
}

function selectTable() {
  const select = document.getElementById("select");
  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      selectCheckBox("select");
    },
    false,
  );
}

// テーブルからデータ選択（せんたく）
function selectCheckBox(mode) {
  let w_cnt = 0; // 選択（せんたく）されているチェックボックスの数
  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");
  let w_textKey = ""; // work
  let w_textMemo = ""; // work

  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      if (w_cnt === 0) {
        // 最初にチェックされている行をワークに退避
        w_textKey = table1.rows[i + 1].cells[1].firstChild.data;
        w_textMemo = table1.rows[i + 1].cells[2].firstChild.data;
      }
      w_cnt++; // 選択されているチェックボックスの数をカウント
    }
  }

  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      showSwal(
        {
          title: "Memo app🩵",
          html: "1つ選択（select）してください。☝️",
          type: "error",
          allowOutsideClick: false,
        },
        "error",
      );
      return 0;
    }
  }

  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      showSwal(
        {
          title: "Memo app🩵",
          html: "1つ以上選択（select）してください。☑️",
          type: "error",
          allowOutsideClick: false,
        },
        "error",
      );
      return 0;
    }
  }
}

function viewStorage() {
  const list = document.getElementById("list");

  // テーブルの行をすべてクリアする
  while (list.rows[0]) list.deleteRow(0);
  // LocalStorage のデータ件数分ループしてテーブルに挿入する
  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);
    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");
    let td4 = document.createElement("td");

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);

    td1.innerHTML = "<input name='chkbox1' type='checkbox'>";
    td2.innerHTML = w_key;
    td3.innerHTML = localStorage.getItem(w_key);
    td4.innerHTML = "<img class='trash' src='img/trush.png' alt='削除'>";
  }

  // tablesorter の適用
  $("#table1").tablesorter({
    sortList: [[1, 0]],
  });

  $("#table1").trigger("update");
}
