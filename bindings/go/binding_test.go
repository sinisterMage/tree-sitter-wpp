package tree_sitter_wpp_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_wpp "github.com/sinistermage/tree-sitter-wpp/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_wpp.Language())
	if language == nil {
		t.Errorf("Error loading W++ grammar")
	}
}
