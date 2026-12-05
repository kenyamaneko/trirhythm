.PHONY: test test-unit test-component-integration test-infrastructure-integration test-e2e-ios test-e2e-android lint typecheck start-metro run-android run-ios

DEV_PORTS_FILE := .dev-ports
# 引数 1: 先に実行する、Metro を起動するターゲットの名前。
load_dev_ports = { test -f $(DEV_PORTS_FILE) || (echo '開発用のポートが決まっていない。先に make $(1) を実行する' && exit 1); } && set -a && . ./$(DEV_PORTS_FILE) && set +a

UNIT_TEST_PATHS := src/domain src/usecase src/test
COMPONENT_INTEGRATION_TEST_PATHS := src/components
INFRASTRUCTURE_INTEGRATION_TEST_PATHS := src/adapter

test:
	npm test

# 対象のパスにまだテストが無い間も、ターゲットを実行できるようにするため、--passWithNoTests を付ける。
test-unit:
	npx jest --passWithNoTests $(UNIT_TEST_PATHS)

test-component-integration:
	npx jest --passWithNoTests $(COMPONENT_INTEGRATION_TEST_PATHS)

test-infrastructure-integration:
	npx jest --passWithNoTests $(INFRASTRUCTURE_INTEGRATION_TEST_PATHS)

# 端末は .detoxrc.js の configurations の名前で選ぶ。端末ごとに動かすテストは、configurations の tests で決まる。
# test-e2e-ios-<端末名> / test-e2e-android-<端末名> で、端末を指定して動かす。iOS と Android は別のポートを使うため、並列に実行できる。
# ケースの項目を載せる JUnit は、端末ごとに別のファイルへ出す。
E2E_IOS_DEVICE ?= iphone-17e
E2E_ANDROID_DEVICE ?= pixel-10a

test-e2e-ios:
	npx detox build -c ios.$(E2E_IOS_DEVICE)
	CASE_JUNIT_OUTPUT_NAME=junit-e2e-ios-$(E2E_IOS_DEVICE).xml npx detox test -c ios.$(E2E_IOS_DEVICE)

test-e2e-android:
	npx detox build -c android.$(E2E_ANDROID_DEVICE)
	CASE_JUNIT_OUTPUT_NAME=junit-e2e-android-$(E2E_ANDROID_DEVICE).xml npx detox test -c android.$(E2E_ANDROID_DEVICE)

test-e2e-ios-%:
	$(MAKE) test-e2e-ios E2E_IOS_DEVICE=$*

test-e2e-android-%:
	$(MAKE) test-e2e-android E2E_ANDROID_DEVICE=$*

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
