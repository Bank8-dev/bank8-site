import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "category",
      label: "policy",
      link: {
        type: "doc",
        id: "api/branch/bank-8-branch",
      },
      items: [
        {
          type: "doc",
          id: "api/branch/policy-list-attributes",
          label: "`GET /v1/admin/attributes`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/policy-put-attribute",
          label: "`PUT /v1/admin/attributes`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/branch/policy-delete-attribute",
          label: "`DELETE /v1/admin/attributes`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/branch/policy-list-sets",
          label: "`GET /v1/admin/policy-sets`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/policy-mode-disable",
          label: "`POST /v1/admin/policy-sets/disable`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/policy-mode-enforce",
          label: "`POST /v1/admin/policy-sets/enforce`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/policy-mode-shadow",
          label: "`POST /v1/admin/policy-sets/shadow`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/policy-get-set",
          label: "`GET /v1/admin/policy-sets/{name}`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/policy-put-set",
          label: "`PUT /v1/admin/policy-sets/{name}`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/branch/policy-delete-set",
          label: "`DELETE /v1/admin/policy-sets/{name}`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/branch/policy-test-set",
          label: "`POST /v1/admin/policy-sets/{name}/test`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/policy-list-relations",
          label: "`GET /v1/admin/relations`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/policy-put-relation",
          label: "`PUT /v1/admin/relations`",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "api/branch/policy-delete-relation",
          label: "`DELETE /v1/admin/relations`",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "api/branch/policy-check-relation",
          label: "`GET /v1/admin/relations/check`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "admin-ui",
      link: {
        type: "doc",
        id: "api/branch/bank-8-branch",
      },
      items: [
        {
          type: "doc",
          id: "api/branch/admin-overview",
          label: "`GET /v1/admin/overview`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/get-admin-ui",
          label: "`GET /v1/admin/ui/{page}`",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "branch",
      items: [
        {
          type: "doc",
          id: "api/branch/record-cash-movement",
          label: "`POST /v1/cash-transactions`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/close-session",
          label: "`POST /v1/cashiers/{session_id}/close`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/shift-summary",
          label: "`GET /v1/cashiers/{session_id}/shift-summary`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/open-session",
          label: "`POST /v1/cashiers/{teller_id}/open`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/list-offices",
          label: "`GET /v1/offices`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/create-office",
          label: "`POST /v1/offices`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/deactivate-office",
          label: "`POST /v1/offices/{id}/deactivate`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/list-tellers",
          label: "`GET /v1/tellers`",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api/branch/create-teller",
          label: "`POST /v1/tellers`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/create-vault-transfer",
          label: "`POST /v1/vault/transfers`",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api/branch/receive-vault-transfer",
          label: "`POST /v1/vault/transfers/{id}/receive`",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "handlers",
      items: [
        {
          type: "doc",
          id: "api/branch/health",
          label: "`GET /v1/health`",
          className: "api-method get",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
