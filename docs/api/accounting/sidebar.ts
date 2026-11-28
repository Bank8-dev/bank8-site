import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "category",
      label: "policy",
      link: {
        type: "doc",
        id: "api/accounting/bank-8-accounting",
      },
      items: [
        {
          type: "doc",
          id: "api/accounting/policy-list-attributes",
          label: "`GET /v1/admin/attributes`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/policy-put-attribute",
          label: "`PUT /v1/admin/attributes`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/accounting/policy-delete-attribute",
          label: "`DELETE /v1/admin/attributes`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/accounting/policy-list-sets",
          label: "`GET /v1/admin/policy-sets`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/policy-mode-disable",
          label: "`POST /v1/admin/policy-sets/disable`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/policy-mode-enforce",
          label: "`POST /v1/admin/policy-sets/enforce`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/policy-mode-shadow",
          label: "`POST /v1/admin/policy-sets/shadow`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/policy-get-set",
          label: "`GET /v1/admin/policy-sets/{name}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/policy-put-set",
          label: "`PUT /v1/admin/policy-sets/{name}`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/accounting/policy-delete-set",
          label: "`DELETE /v1/admin/policy-sets/{name}`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/accounting/policy-test-set",
          label: "`POST /v1/admin/policy-sets/{name}/test`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/policy-list-relations",
          label: "`GET /v1/admin/relations`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/policy-put-relation",
          label: "`PUT /v1/admin/relations`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/accounting/policy-delete-relation",
          label: "`DELETE /v1/admin/relations`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/accounting/policy-check-relation",
          label: "`GET /v1/admin/relations/check`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "accounting",
      link: {
        type: "doc",
        id: "api/accounting/bank-8-accounting",
      },
      items: [
        {
          type: "doc",
          id: "api/accounting/list-fx-rates",
          label: "`GET /v1/fx-rates`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/create-fx-rate",
          label: "`POST /v1/fx-rates`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/list-gl-accounts",
          label: "`GET /v1/gl-accounts`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/create-gl-account",
          label: "`POST /v1/gl-accounts`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/get-gl-account",
          label: "`GET /v1/gl-accounts/{id}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/update-gl-account",
          label: "`PUT /v1/gl-accounts/{id}`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/accounting/deactivate-gl-account",
          label: "`POST /v1/gl-accounts/{id}/deactivate`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/list-journal-entries",
          label: "`GET /v1/journal-entries`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/get-journal-entry",
          label: "`GET /v1/journal-entries/{id}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/list-mapping-rules",
          label: "`GET /v1/mapping-rules`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/create-mapping-rule",
          label: "`POST /v1/mapping-rules`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/resolve-mapping-rule",
          label: "`GET /v1/mapping-rules/resolve`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/list-periods",
          label: "`GET /v1/periods`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/create-period",
          label: "`POST /v1/periods`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/run-revaluation",
          label: "`POST /v1/revaluation/run`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/accounting/balance-sheet",
          label: "`GET /v1/statements/balance-sheet`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/profit-loss",
          label: "`GET /v1/statements/profit-loss`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/trial-balance",
          label: "`GET /v1/trial-balance`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "admin-ui",
      link: {
        type: "doc",
        id: "api/accounting/bank-8-accounting",
      },
      items: [
        {
          type: "doc",
          id: "api/accounting/admin-overview",
          label: "`GET /v1/admin/overview`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/accounting/get-admin-ui",
          label: "`GET /v1/admin/ui/{page}`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "handlers",
      items: [
        {
          type: "doc",
          id: "api/accounting/health",
          label: "`GET /v1/health`",
          className: "api-method get",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
