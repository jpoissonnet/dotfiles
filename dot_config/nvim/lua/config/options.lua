-- Options are automatically loaded before lazy.nvim startup
-- Default options that are always set: https://github.com/LazyVim/LazyVim/blob/main/lua/lazyvim/config/options.lua
-- Add any additional options here

-- terraform-ls floods the log when it attaches inside node_modules
vim.lsp.log.set_level("off")

-- LazyVim turns relative line numbers on; keep absolute numbers only.
vim.opt.relativenumber = false
