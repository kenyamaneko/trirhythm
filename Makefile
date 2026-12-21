.PHONY: test test-e2e test-e2e-ios test-e2e-android lint typecheck start-metro run-android run-ios

DEV_PORTS_FILE := .dev-ports
# 引数 1: 先に実行する、Metro を起動するターゲットの名前。
load_dev_ports = { test -f $(DEV_PORTS_FILE) || (echo '開発用のポートが決まっていない。先に make $(1) を実行する' && exit 1); } && set -a && . ./$(DEV_PORTS_FILE) && set +a

test:
	npm test

# 端末は .detoxrc.js の configurations の名前で選ぶ。
# iOS と Android は別のポートを使うため、並列に実行できる。
# ケースの項目を載せる JUnit は、端末ごとに別のファイルへ出す。
# 実行のたびに、iOS は共有のシミュレーターを複製して起動し、Android は空いているポートでエミュレーターを起動する。終わると、起動したものだけを止める。
E2E_IOS_DEVICE ?= iphone-17e
E2E_ANDROID_DEVICE ?= pixel-10a
E2E_IOS_BASE_SIMULATOR ?= iPhone_17e_iOS_26.4
E2E_ANDROID_AVD ?= Pixel_10a_API_36
# ビルドはセッションに接続しないが、Detox が設定の検査でセッションのサーバーの形を求めるため、仮のポートを渡す。
E2E_BUILD_SESSION_PORT := 12000

test-e2e:
	$(MAKE) -j2 test-e2e-ios test-e2e-android

test-e2e-ios:
	E2E_SESSION_PORT=$(E2E_BUILD_SESSION_PORT) npx detox build -c ios.$(E2E_IOS_DEVICE)
	node scripts/withE2eDevice.cjs ios $(E2E_IOS_BASE_SIMULATOR) -- env CASE_JUNIT_OUTPUT_NAME=junit-e2e-ios-$(E2E_IOS_DEVICE).xml npx detox test -c ios.$(E2E_IOS_DEVICE)

test-e2e-android:
	E2E_SESSION_PORT=$(E2E_BUILD_SESSION_PORT) npx detox build -c android.$(E2E_ANDROID_DEVICE)
	node scripts/withE2eDevice.cjs android $(E2E_ANDROID_AVD) -- env CASE_JUNIT_OUTPUT_NAME=junit-e2e-android-$(E2E_ANDROID_DEVICE).xml npx detox test -c android.$(E2E_ANDROID_DEVICE)

lint:
	npm run lint

typecheck:
	npm run typecheck

# Metro の既定のポートは、プロダクトのポート番号の範囲の外のため、範囲の中の空いているポートを選んで起動する。
start-metro:
	node scripts/selectMetroPort.cjs $(DEV_PORTS_FILE)
	$(call load_dev_ports,start-metro) && npx react-native start --port $$METRO_PORT

run-android:
	$(call load_dev_ports,start-metro) && npx react-native run-android --port $$METRO_PORT

run-ios:
	$(call load_dev_ports,start-metro) && npx react-native run-ios --port $$METRO_PORT
